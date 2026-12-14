import { Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RecapPage from "./pages/RecapPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/r/:slug" element={<RecapPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
