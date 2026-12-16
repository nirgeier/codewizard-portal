import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { claudeNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("claude-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("claude-labs", slug)?.title ?? "Claude Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <CoursePage coursePrefix="claude-labs" slug={slug} groups={claudeNav} />
  );
}