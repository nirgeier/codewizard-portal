import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { aiNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("ai-course");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("ai-course", slug)?.title ?? "AI / MCP on Kubernetes" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CoursePage coursePrefix="ai-course" slug={slug} groups={aiNav} />;
}