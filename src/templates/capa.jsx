// src/templates/capa.jsx

import CapaLayout from "../components/layouts/CapaLayout";
import { tl } from "../i18n";

export default {
  nome: tl("Capa"),
  layout: (props) => {
    const conteudo = <CapaLayout {...props} />;
    if (!props.printing) return conteudo;
    return (
      <div className="print-container">
        <div className="page-break">{conteudo}</div>
      </div>
    );
  },
};
