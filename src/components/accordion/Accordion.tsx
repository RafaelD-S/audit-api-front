import { useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Close from "../../assets/close.svg";
import Copy from "../../assets/copy.svg";
import ChevronDown from "../../assets/chevron-down.svg";
import useTypewriter from "../../utils/useTypingEffect";
import MarkdownRenderer from "../MarkdownRenderer/MarkdownRenderer";
import "./accordion.styles.scss";

const COLLAPSED_HEIGHT = 120;

const Accordion = ({
  onDelete,
  content,
  model,
}: {
  onDelete: () => void;
  content: string;
  model: string;
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isExpandable, setIsExpandable] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const animatedText = useTypewriter(content);

  useLayoutEffect(() => {
    const element = contentRef.current;
    if (!element) return;

    const measureOverflow = () => {
      setIsExpandable(element.scrollHeight > COLLAPSED_HEIGHT);
    };

    measureOverflow();
    const observer = new ResizeObserver(measureOverflow);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      alert("Copiado");
    } catch (error) {
      console.error("Failed to copy:", error);
      alert("Erro ao copiar");
    }
  };

  const handleContentKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (isExpandable && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      setIsExpanded((expanded) => !expanded);
    }
  };

  return (
    <article className="accordion">
      <header className="accordion__header">
        <p className="accordion__overline">{model}</p>
        <div className="accordion__actions">
          <button type="button" aria-label="Copiar resposta" onClick={handleCopy}>
            <img src={Copy} width={20} height={20} alt="" />
          </button>
          <button type="button" aria-label="Excluir resposta" onClick={onDelete}>
            <img src={Close} width={20} height={20} alt="" />
          </button>
        </div>
      </header>
      <div
        className={[
          "accordion__content",
          isExpandable && !isExpanded ? "accordion__content--truncated" : "",
          isExpandable ? "accordion__content--expandable" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onKeyDown={handleContentKeyDown}
        role={isExpandable ? "button" : undefined}
        tabIndex={isExpandable ? 0 : undefined}
        aria-expanded={isExpandable ? isExpanded : undefined}
      >
        <div ref={contentRef}>
          <MarkdownRenderer content={animatedText} />
        </div>
        {isExpandable && (
          <div
            className="accordion__fade"
            onClick={() => {
              setIsExpanded((expanded) => !expanded);
            }}
          >
            <img className="accordion__close-icon" src={ChevronDown} alt="close" />
          </div>
        )}
      </div>
    </article>
  );
};

export default Accordion;
