import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import ErrorBoundary from "@/components/errorBoundary";

const Demo0 = lazy(() => import("./pages/Demo0"));
const Demo1 = lazy(() => import("./pages/Demo1"));
const Demo2 = lazy(() => import("./pages/Demo2"));
const Demo3 = lazy(() => import("./pages/Demo3"));

const Fallback = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  color: #fff;
  font-family: monospace;
`;

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const dir = i18n.language === "ar" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <Suspense fallback={<Fallback>Loading...</Fallback>}>
      <Routes>
        <Route path="/" element={<Navigate to="/demo1" replace />} />
        <Route path="/demo0" element={<ErrorBoundary><Demo0 /></ErrorBoundary>} />
        <Route path="/demo1" element={<ErrorBoundary><Demo1 /></ErrorBoundary>} />
        <Route path="/demo2" element={<ErrorBoundary><Demo2 /></ErrorBoundary>} />
        <Route path="/demo3" element={<ErrorBoundary><Demo3 /></ErrorBoundary>} />
        <Route path="*" element={<Navigate to="/demo1" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
