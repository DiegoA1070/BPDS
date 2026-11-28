import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // AQUÍ SE CONECTARÁ AWS COGNITO:
    // const client = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
    // const command = new InitiateAuthCommand({ ... });

    // Simulación de usuarios por rol para pruebas locales:
    if (email === 'admin@tienda.com' && password === 'admin123') {
      return NextResponse.json({
        user: {
          id: 'usr-admin-01',
          name: 'Administrador Principal',
          email,
          role: 'admin',
          tenantId: 'tenant-001',
        },
        token: 'jwt-aws-cognito-admin-token',
      });
    }

    if (email === 'cajero@tienda.com' && password === 'cajero123') {
      return NextResponse.json({
        user: {
          id: 'usr-emp-01',
          name: 'Cajero Turno 1',
          email,
          role: 'empleado',
          tenantId: 'tenant-001',
        },
        token: 'jwt-aws-cognito-empleado-token',
      });
    }

    return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ error: 'Error en el servidor' }, { status: 500 });
  }
}