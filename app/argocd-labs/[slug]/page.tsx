import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { getDoc } from "@/lib/md";

export function generateStaticParams() {
  return generateCourseStaticParams("argocd-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("argocd-labs", slug)?.title ?? "Argo CD Labs" };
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
    <CoursePage coursePrefix="argocd-labs" slug={slug} groups={[]} />
  );
}
