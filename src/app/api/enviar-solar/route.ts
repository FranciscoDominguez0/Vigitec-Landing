import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { calcularFinanciamiento } from '@/utils/financiamiento';
import { generarTemplateCorreo } from '@/utils/emailTemplate';
import {
  esProvinciaConCoberturaSolar,
  MENSAJE_FUERA_DE_COBERTURA_SOLAR,
} from '@/utils/coberturaSolar';

export async function POST(req: Request) {
  try {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return NextResponse.json({ success: false, message: 'Error de configuracion del servidor de correos.' });
    }

    const resend = new Resend(resendApiKey);
    const turnstileSecretKey = process.env.TURNSTILE_SECRET_KEY || '';
    
    const body = await req.json();

    const cliente = {
      nombre: (body.Nombre || '').trim(),
      cedula: (body.Cedula || body.cedula || body['Cédula'] || '').trim(),
      telefono: (body.Telefono || body.telefono || body['Teléfono'] || '').trim(),
      provincia: (body.Provincia || body.provincia || '').trim(),
      direccion: (body.Direccion || body.direccion || body['Dirección'] || '').trim()
    };
    
    const servicio = (body.Servicio || '').trim();
    const anos = parseInt(body.Anos || '0', 10);
    const turnstileResponse = body['cf-turnstile-response'] || '';

    if (!esProvinciaConCoberturaSolar(cliente.provincia)) {
      return NextResponse.json(
        { success: false, message: MENSAJE_FUERA_DE_COBERTURA_SOLAR },
        { status: 400 }
      );
    }

    if (!turnstileResponse) {
      return NextResponse.json({ success: false, message: 'Por favor, complete el desafío de seguridad.' });
    }

    // Verificar Turnstile
    if (turnstileSecretKey) {
      const verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
      const verifyResponse = await fetch(verifyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret: turnstileSecretKey,
          response: turnstileResponse
        })
      });
      const verifyData = await verifyResponse.json();
      if (!verifyData.success) {
        return NextResponse.json({ success: false, message: 'Verificacion de seguridad fallida. Intentelo de nuevo.' });
      }
    }

    const finanzas = calcularFinanciamiento(servicio, anos);
    const htmlMensaje = generarTemplateCorreo(cliente, servicio, finanzas);
    
    const correoDestino = process.env.SMTP_DESTINATION || 'dominguezf225@gmail.com';
    const asunto = `Vigi-Solar - Nueva Solicitud (${cliente.provincia})`;

    const result = await resend.emails.send({
      from: 'Vigitec Web <onboarding@resend.dev>',
      to: correoDestino,
      subject: asunto,
      html: htmlMensaje,
      text: `NUEVA SOLICITUD - Nombre: ${cliente.nombre} | Provincia: ${cliente.provincia} | Direccion: ${cliente.direccion} | Telefono: ${cliente.telefono} | Interes: ${servicio}. Favor contactar al cliente.`
    });

    if (result.error) {
      console.error(result.error);
      return NextResponse.json({ success: false, message: 'Error al enviar a traves de Resend. Intentelo mas tarde.' });
    }

    return NextResponse.json({ success: true, message: '' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Ha ocurrido un error inesperado. Intentelo mas tarde.' });
  }
}
