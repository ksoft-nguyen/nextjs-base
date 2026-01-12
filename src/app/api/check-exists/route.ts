import { withDBInit } from '@/app/utils/connectDb';
import { NextResponse } from 'next/server';
import { Product, Customer, BaseUser, Category, Order, Size } from '@/app/models';
import { ModelStatic, Model } from 'sequelize';
const TableMap: Record<string, ModelStatic<Model>> = {
  BaseUsers: BaseUser,
  Products: Product,
  Customers: Customer,
  Categories: Category,
  Orders: Order,
  Sizes: Size
};

const existCheck = async (req: Request) => {
  try {
    const body = await req.json();
    const { table, field, value } = body;

    const model = TableMap[table];
    if (!model) {
      return NextResponse.json({ message: `Unknown table: ${table}`, success: false }, { status: 400 });
    }

    if (typeof field !== 'string' || !/^[a-zA-Z0-9_]+$/.test(field)) {
      return NextResponse.json({ message: 'Invalid field', success: false }, { status: 400 });
    }

    const whereClause = { [field]: value };

    const existed = await model.findOne({ where: whereClause, paranoid: false });
    return NextResponse.json({ existed: !!existed, success: true });
  } catch (error) {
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

export const POST = withDBInit(existCheck);
