import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { k8sNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";
import { tasksForLab } from "@/lib/k8s-tasks";

export function generateStaticParams() {
  return generateCourseStaticParams("kubernetes-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("kubernetes-labs", slug)?.title ?? "Kubernetes Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <CoursePage
      coursePrefix="kubernetes-labs"
      slug={slug}
      groups={k8sNav}
      relatedTasks={tasksForLab(slug)}
    />
  );
}