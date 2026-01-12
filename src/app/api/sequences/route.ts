import { withDBInit } from '@/app/utils/connectDb';
import sequelize from '@/app/utils/db.config';
import { NextResponse } from 'next/server';
import { executeGenerateSequence } from '@/app/utils/sequence';

const generateSequence = async (req: Request) => {
  const body = await req.json();
  const { code } = body;
  const transaction = await sequelize.transaction();

  try {
    const result = await executeGenerateSequence(code, transaction);

    await transaction.commit();
    return NextResponse.json({ data: result, success: true });
  } catch (error) {
    await transaction.rollback();
    console.error(`Error generating sequence for code ${code}:`, error);
    return NextResponse.json(
      {
        message: (error as Error).message,
        errorData: error,
        success: false,
        error: true,
      },
      { status: 500 }
    );
  }
};

export const POST = withDBInit(generateSequence);
