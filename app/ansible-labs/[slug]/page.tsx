import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { ansibleNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("ansible-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("ansible-labs", slug)?.title ?? "Ansible Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <CoursePage coursePrefix="ansible-labs" slug={slug} groups={ansibleNav} />
  );
}