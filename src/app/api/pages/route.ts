// /api/pages/route.ts
import { PageAttributes, PageInput } from '@/app/models';
import PageRepository from '@/app/repositories/page.repository';
import { withDBInit } from '@/app/utils/connectDb';
import { pick } from 'lodash';
import { NextResponse } from 'next/server';

const getPages = async (req: Request) => {
  try {
    const pageRepository = new PageRepository();
    const { searchParams } = new URL(req.url);
    const filters = Object.fromEntries(searchParams.entries());
    const data = await pageRepository.paginateByCriteria(filters);
    return NextResponse.json({ ...data, success: true });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, errorData: error, success: false, error: true },
      { status: 500 }
    );
  }
};

const createPage = async (req: Request) => {
  try {
    const pageRepository = new PageRepository();
    const body = await req.json();
    const input = pick(body, [...PageAttributes]) as PageInput;
    const data = await pageRepository.create(input);
    return NextResponse.json({ data, success: true });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, errorData: error, success: false, error: true },
      { status: 500 }
    );
  }
};

export const GET = withDBInit(getPages);
export const POST = withDBInit(createPage);
