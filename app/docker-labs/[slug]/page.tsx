import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { dockerNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("docker-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("docker-labs", slug)?.title ?? "Docker Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <CoursePage coursePrefix="docker-labs" slug={slug} groups={dockerNav} />
  );
}