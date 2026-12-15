import { useState } from "react";
import Input from "../components/input/Input";
import SelectInline from "../components/select-inline/Select-inline";
import type { ISelectOption } from "../components/select-inline/select-inline.interface";
import ContentSwitcher from "../components/content-switcher/ContentSwitcher";
import TextField from "../components/text-field/TextField";
import "./Home.styles.scss";
import Accordion from "../components/accordion/Accordion";

const API_BASE_URL = "/api/audit/natural-text/";

const modelOptions: ISelectOption[] = [
  {
    label: "Gemini Hydrogen",
    value: "hydrogen",
  },
  {
    label: "Gemini flash",
    value: "flash",
  },
  {
    label: "Gemini flash-lite",
    value: "flash-lite",
  },
];

type InputMode = "natural" | "separate";

const inputModeOptions = [
  { label: "Texto natural", value: "natural" },
  { label: "Informar links", value: "separate" },
] satisfies { label: string; value: InputMode }[];

const Home = () => {
  const [inputValue, setInputValue] = useState<string>(localStorage.getItem("inputValue") || "");
  const [meetingMinutesLink, setMeetingMinutesLink] = useState<string>(
    localStorage.getItem("meetingMinutesLink") || "",
  );
  const [questionnaireLink, setQuestionnaireLink] = useState<string>(
    localStorage.getItem("questionnaireLink") || "",
  );
  const [inputMode, setInputMode] = useState<InputMode>(
    localStorage.getItem("inputMode") === "separate" ? "separate" : "natural",
  );
  const [responseTextList, setResponseTextList] = useState<{ content: string; model: string }[]>(
    JSON.parse(localStorage.getItem("responses") ?? "[]"),
  );
  const [selectedModel, setSelectedModel] = useState<string>(modelOptions[0].value);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    let entry = inputValue;

    if (inputMode === "natural") {
      const links = inputValue.match(/(?:https?:\/\/|www\.)[^\s]+/gi) ?? [];
      if (links.length !== 2) {
        setErrorMessage("É necessário informar exatamente dois links.");
        return;
      }
    } else {
      const isLink = (value: string) => /^(?:https?:\/\/|www\.)\S+$/i.test(value.trim());
      if (!isLink(meetingMinutesLink) || !isLink(questionnaireLink)) {
        setErrorMessage("Informe um link válido para cada documento.");
        return;
      }

      entry = `Esse é o link da Ata de Reunião Preliminar: ${meetingMinutesLink.trim()}. O Questionário de Avaliação do Controle Interno está em ${questionnaireLink.trim()}`;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const response = await fetch(`${API_BASE_URL}${selectedModel}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entrada: entry,
        }),
      });

      if (!response.ok) {
        throw new Error("Erro ao enviar o comando");
      }

      const data = await response.text();
      const newItens = [...responseTextList, { content: data, model: selectedModel }];

      setResponseTextList(newItens);

      localStorage.setItem("responses", JSON.stringify(newItens));
    } catch (error) {
      setErrorMessage(String(error));
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="home">
      <div
        className={
          responseTextList.length > 0
            ? "home__content home__content--has-responses"
            : "home__content"
        }
      >
        <div className="home__header">
          <h1>IFBA</h1>
          <h2>Entendimento do Controle Interno</h2>
          <h3>Rafael Dantas - Liz Maria - Vinicius Santos - Sheldon Mesquita</h3>
          {errorMessage.length > 0 && <p className="home__error">{errorMessage}</p>}
        </div>
        <form className="home__form" onSubmit={handleSubmit}>
          <ContentSwitcher
            ariaLabel="Forma de informar os links"
            options={inputModeOptions}
            value={inputMode}
            onChange={(mode) => {
              setInputMode(mode);
              localStorage.setItem("inputMode", mode);
              setErrorMessage("");
            }}
          />
          {inputMode === "separate" && (
            <TextField
              id="meeting-minutes-link"
              label="Link da Ata de Reunião Preliminar"
              type="text"
              inputMode="url"
              placeholder="https://..."
              value={meetingMinutesLink}
              disabled={loading}
              onChange={(e) => {
                localStorage.setItem("meetingMinutesLink", e.target.value);
                setMeetingMinutesLink(e.target.value);
                setErrorMessage("");
              }}
            />
          )}
          <Input
            label={
              inputMode === "separate"
                ? "Link do Questionário de Avaliação do Controle Interno"
                : undefined
            }
            id={inputMode === "separate" ? "questionnaire-link" : undefined}
            placeholder={
              inputMode === "natural"
                ? "Descreva onde estão os links da ata e do questionário"
                : "Link do Questionário de Avaliação do Controle Interno"
            }
            aria-label={
              inputMode === "separate"
                ? "Link do Questionário de Avaliação do Controle Interno"
                : "Descreva onde estão os links da ata e do questionário"
            }
            value={inputMode === "natural" ? inputValue : questionnaireLink}
            selectInline={
              <SelectInline
                label="Modelos"
                options={modelOptions}
                disabled={loading}
                onChange={(e) => setSelectedModel(e.target.value)}
              />
            }
            onChange={(e) => {
              if (inputMode === "natural") {
                localStorage.setItem("inputValue", e.target.value);
                setInputValue(e.target.value);
              } else {
                localStorage.setItem("questionnaireLink", e.target.value);
                setQuestionnaireLink(e.target.value);
              }
              setErrorMessage("");
            }}
            disabled={loading}
          />
        </form>

        {responseTextList.length > 0 && (
          <div className="home__responses">
            {responseTextList
              .map((item) => (
                <Accordion
                  model={
                    modelOptions.find((option) => option.value === item.model)?.label ?? item.model
                  }
                  key={`${item.model}-${item.content}`}
                  content={item.content}
                  onDelete={() => {
                    setResponseTextList((response) => {
                      const newItens = response.filter((f) => f.content !== item.content);
                      localStorage.setItem("responses", JSON.stringify(newItens));

                      return newItens;
                    });
                  }}
                />
              ))
              .reverse()}
          </div>
        )}
      </div>
    </section>
  );
};

export default Home;
