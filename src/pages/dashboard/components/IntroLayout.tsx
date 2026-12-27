import ProjectIntro from "../panel/projectIntro";
import { GridWrapper } from "@/pages/dashboard/components/contentLayout";

export default function IntroLayout() {
  return (
    <GridWrapper key="intro">
      <ProjectIntro />
    </GridWrapper>
  );
}
