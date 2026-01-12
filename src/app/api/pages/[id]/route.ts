// /api/pages/[id]/route.ts
import PageRepository from '@/app/repositories/page.repository';
import { withDBInit } from '@/app/utils/connectDb';
import { BaseProps } from '@/app/types';
import { PageAttributes, PageInput } from '@/app/models';
import { pick } from 'lodash';
import { NextResponse } from 'next/server';

const getPageById = async (req: Request, props: BaseProps) => {
  try {
    const pageRepository = new PageRepository();
    const { id } = await props.params;

    if (!id) return NextResponse.json({ message: 'Missing page id', success: false }, { status: 400 });

    const page = await pageRepository.findOne({ where: { id } });
    if (!page) return NextResponse.json({ message: 'Page not found', success: false }, { status: 404 });

    return NextResponse.json({ data: page, success: true });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, errorData: error, success: false, error: true },
      { status: 500 }
    );
  }
};

const updatePage = async (req: Request, props: BaseProps) => {
  try {
    const { id } = await props.params;
    const body = await req.json();
    const input = pick(body, [...PageAttributes]) as PageInput;

    if (!id) return NextResponse.json({ message: 'Missing page id', success: false }, { status: 400 });

    const pageRepository = new PageRepository();
    const existing = await pageRepository.findOne({ where: { id } });

    if (!existing) return NextResponse.json({ message: 'Page not found', success: false }, { status: 404 });

    const updated = await existing.update(input);
    return NextResponse.json({ updated, success: true });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, errorData: error, success: false, error: true },
      { status: 500 }
    );
  }
};

const deletePage = async (req: Request, props: BaseProps) => {
  try {
    const { id } = await props.params;

    if (!id) return NextResponse.json({ message: 'Missing page id', success: false }, { status: 400 });

    const pageRepository = new PageRepository();
    const affected = await pageRepository.delete({ where: { id } });

    return NextResponse.json({ deleted: affected, success: true });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, errorData: error, success: false, error: true },
      { status: 500 }
    );
  }
};

export const GET = withDBInit(getPageById);
export const PUT = withDBInit(updatePage);
export const DELETE = withDBInit(deletePage);
