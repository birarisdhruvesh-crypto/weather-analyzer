import React, { useState } from "react";
import { LandingPage } from "./pages/LandingPage";
import { SymptomChecker } from "./pages/SymptomChecker";
import { ResultsPage } from "./pages/ResultsPage";
import { DoctorsPage } from "./pages/DoctorsPage";
import { type PredictionResult } from "./api/healthApi";

export type Page = "landing" | "checker" | "results" | "doctors";

export interface AppState {
  currentPage: Page;
  predictionResult: PredictionResult | null;
  userInfo: { name: string; age: number; gender: string } | null;
}

export default function App() {
  const [state, setState] = useState<AppState>({
    currentPage: "landing",
    predictionResult: null,
    userInfo: null,
  });

  const navigate = (page: Page) => setState((s) => ({ ...s, currentPage: page }));

  const onPredictionComplete = (
    result: PredictionResult,
    userInfo: { name: string; age: number; gender: string }
  ) => {
    setState({ currentPage: "results", predictionResult: result, userInfo });
  };

  return (
    <div className="min-h-screen">
      {state.currentPage === "landing" && (
        <LandingPage onStart={() => navigate("checker")} onDoctors={() => navigate("doctors")} />
      )}
      {state.currentPage === "checker" && (
        <SymptomChecker
          onBack={() => navigate("landing")}
          onComplete={onPredictionComplete}
        />
      )}
      {state.currentPage === "results" && state.predictionResult && (
        <ResultsPage
          result={state.predictionResult}
          userInfo={state.userInfo!}
          onBack={() => navigate("checker")}
          onFindDoctors={() => navigate("doctors")}
          onRestart={() => navigate("landing")}
        />
      )}
      {state.currentPage === "doctors" && (
        <DoctorsPage onBack={() => navigate(state.predictionResult ? "results" : "landing")} />
      )}
    </div>
  );
}
