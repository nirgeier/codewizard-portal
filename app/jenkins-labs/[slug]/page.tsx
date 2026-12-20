import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("jenkins-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("jenkins-labs", slug)?.title ?? "Jenkins Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Flat course: the sidebar and prev/next are built from flatLabs, so the
  // nav groups are not used.
  return (
    <CoursePage coursePrefix="jenkins-labs" slug={slug} groups={[]} />
  );
}
