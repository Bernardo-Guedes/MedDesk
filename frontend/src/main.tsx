import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router";
import './index.css'
import App from './App.tsx'
import { ProvedorProfissional } from "@/admin/pages/ProfissionalAtual.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ProvedorProfissional>
        <App />
      </ProvedorProfissional>
    </BrowserRouter>
  </StrictMode>
);
