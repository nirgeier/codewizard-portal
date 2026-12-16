import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { n8nNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("n8n-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("n8n-labs", slug)?.title ?? "n8n Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CoursePage coursePrefix="n8n-labs" slug={slug} groups={n8nNav} />;
}