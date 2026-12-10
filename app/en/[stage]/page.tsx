import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DiagnosisPage } from "../../reading/diagnosis";
import { LessonPage } from "../../reading/lesson";
import { TransferPage } from "../../reading/transfer";
import { isLearningStage, pageLabels } from "../../reading/navigation";

const screens = { diagnosis: DiagnosisPage, lesson: LessonPage, transfer: TransferPage };
type Props = { params: Promise<{ stage: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { stage } = await params;
  return isLearningStage(stage) ? { title: pageLabels[stage].en + " · Sky Learning AI" } : {};
}

export default async function Page({ params }: Props) {
  const { stage } = await params;
  if (!isLearningStage(stage)) notFound();
  const Screen = screens[stage];
  return <Screen />;
}
