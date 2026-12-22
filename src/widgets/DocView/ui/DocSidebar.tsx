import React from "react";
import { Button } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { IDocFile } from "../model";
// Импорт иконок файлов
import pdfIcon from "../../../assets/icons/Pdf.svg";
import excelIcon from "../../../assets/icons/excel.svg";
import wordIcon from "../../../assets/icons/word.svg";
// Импорт иконок действий
import downLoadAll from "../../../assets/icons/download.svg";
import downLoadLetter from "../../../assets/icons/letter-download.svg";
import { ResolutionOfLetter } from "@widgets/ResolutionOfLetter";
import { If } from "@shared/ui";

interface IProps {
  files: IDocFile[];
  activeFileId?: number;
  onFileSelect: (file: IDocFile) => void;
}

export const DocSidebar: React.FC<IProps> = ({
  files,
  activeFileId,
  onFileSelect,
}) => {
  const navigate = useNavigate();
  const { id } = useParams();
  // Карта иконок
  const ICON_MAP: Record<string, string> = {
    pdf: pdfIcon,
    xls: excelIcon,
    doc: wordIcon,
  };
  const [isLetterExecutionVisible, setIsLetterExecutionVisible] = React.useState(false);


  return (
    <div className="docView__right">
      <h4 className="docView__right-title">Вложения</h4>
      <div className="docView__right-files">
        {files?.map((file) => (
          <div
            key={file.id}
            className={`file-card ${activeFileId === file.id ? "active" : ""}`}
            onClick={() => onFileSelect(file)}
          >
            {/* Иконка через img */}
            <img
              src={ICON_MAP[file.type] || pdfIcon}
              alt=""
              width={34}
              height={34}
              className="file-card-icon"
            />
            <span className="file-name">{file.name}</span>
          </div>
        ))}
      </div>

      <div className="docView__right-crud">
        <Button
          type="link"
          className="btn-link-style"
          icon={<img src={downLoadLetter} alt="" width={18} height={22} />}
        >
          Скачать письмо
        </Button>
        <Button
          type="link"
          className="btn-link-style"
          icon={<img src={downLoadAll} alt="" width={24} height={24} />}
        >
          Скачать все файлы
        </Button>
      </div>

      <div className="docView__right-actions">
        <Button danger className="action-btn">
          Отказать
        </Button>
        <Button
          className="action-btn"
          onClick={() => navigate(`/modules/correspondence/${id}/execution`)}
        >
          Исполнение
        </Button>
        <Button type="primary" className="action-btn" onClick={() => setIsLetterExecutionVisible(true)}>
           Создать визу
        </Button>
      </div>
     <If is={isLetterExecutionVisible}>
       <ResolutionOfLetter isLetterExecutionVisible={isLetterExecutionVisible} setIsLetterExecutionVisible={setIsLetterExecutionVisible} />
     </If>
    </div>
  );
};
