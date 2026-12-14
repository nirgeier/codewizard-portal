import type { Metadata } from "next";
import { generateCourseStaticParams, CoursePage } from "@/components/CoursePage";
import { tfNav } from "@/lib/nav";
import { getDoc } from "@/lib/md";
import { tfTasksForLab } from "@/lib/terraform-tasks";

export function generateStaticParams() {
  return generateCourseStaticParams("terraform-labs");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDoc("terraform-labs", slug)?.title ?? "Terraform Labs" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <CoursePage
      coursePrefix="terraform-labs"
      slug={slug}
      groups={tfNav}
      relatedTasks={tfTasksForLab(slug)}
    />
  );
}