import ProjectIntro from "../panel/projectIntro";
import { GridWrapper } from "@/pages/Demo1/components/contentLayout";

export default function IntroLayout() {
  return (
    <GridWrapper key="intro">
      <ProjectIntro />
    </GridWrapper>
  );
}
