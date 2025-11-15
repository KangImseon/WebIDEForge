"use client";

import CodeMirror from "@uiw/react-codemirror";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";
import { indentUnit } from "@codemirror/language";
import { useMemo } from "react";

interface CodeEditorProps {
  selectedFile: string;
  fileContents: { [key: string]: string };
  setFileContents: React.Dispatch<
    React.SetStateAction<{ [key: string]: string }>
  >;
  onExecute?: () => void;
}

const CodeEditor = ({
  selectedFile,
  fileContents,
  setFileContents,
  onExecute,
}: CodeEditorProps) => {
  const getLanguageExtension = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "html":
        return [html()];
      case "css":
        return [css()];
      case "js":
        return [javascript()];
      default:
        return [];
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "html":
        return {
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 17.56L8.45 16.11l-.26-1.43H12v-1.48H6.69l.56 3.08L12 18.43v-0.87zM12 10.35H8.61l-.25-1.42H12V7.42H6.11l.79 4.35H12V10.35z" />
              <path d="M22 0H2v24h20V0zM20 22H4V2h16V22z" />
              <path d="M16.54 16.11L12 17.56v0.87l4.95-1.15l0.56-3.08H12v1.48h3.81L16.54 16.11z" />
              <path d="M17.89 7.42H12v1.51h4.14l-0.25 1.42H12v1.48h5.21L17.89 7.42z" />
            </svg>
          ),
          color: "text-orange-500",
        };
      case "css":
        return {
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 3l-.65 3.34h13.59L17.5 8.5H3.92l-.66 3.33h13.59l-.76 3.81L12 16.85l-4.09-1.21l.23-1.14H5.24l-.47 2.38L12 18.15l7.23-1.27L20.5 3H5z" />
              <path d="M2 0h20v24H2V0zm18 22V2H4v20H20z" />
            </svg>
          ),
          color: "text-blue-500",
        };
      case "js":
        return {
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M0 0h24v24H0V0z" fill="none" />
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22L12 18.77L5.82 22L7 14.14L2 9.27l6.91-1.01L12 2z" />
              <path d="M16.5 12c0 1.38-1.12 2.5-2.5 2.5s-2.5-1.12-2.5-2.5S12.62 9.5 14 9.5s2.5 1.12 2.5 2.5z" />
              <circle cx="16" cy="8" r="1" />
              <path d="M7.93 11.85L7 16h2l.85-3.44c.31-.31.62-.56.97-.72l-.89-3.59c-.35.16-.66.41-.93.72L8.15 8H6.15l.85 3.44c.31.31.62.56.93.72z" />
            </svg>
          ),
          color: "text-yellow-500",
        };
      default:
        return {
          icon: (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
            </svg>
          ),
          color: "text-slate-400",
        };
    }
  };

  const handleCodeChange = (value: string) => {
    setFileContents({
      ...fileContents,
      [selectedFile]: value,
    });
  };

  // Create keymap extension for Cmd+S
  const saveKeymap = useMemo(() => {
    if (!onExecute) return [];

    return [
      keymap.of([
        {
          key: "Mod-s",
          preventDefault: true,
          run: () => {
            onExecute();
            return true;
          },
        },
      ]),
    ];
  }, [onExecute]);

  const fileIcon = getFileIcon(selectedFile);

  return (
    <div className="flex-1 bg-slate-950/95 backdrop-blur-sm text-slate-200 border-r border-slate-700/50 flex flex-col">
      {/* Tab Bar */}
      <div className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50 flex-shrink-0">
        <div className="flex items-center">
          <div className="flex items-center space-x-3 px-4 py-3 bg-slate-800/60 border-r border-slate-600/30">
            <span className={fileIcon.color}>{fileIcon.icon}</span>
            <span className="text-sm font-medium text-slate-200">
              {selectedFile}
            </span>
            <button className="text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 p-1 rounded transition-colors ml-2">
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <div className="h-full">
          <CodeMirror
            value={fileContents[selectedFile] || "// 파일을 선택하세요."}
            onChange={handleCodeChange}
            theme={oneDark}
            extensions={[
              ...getLanguageExtension(selectedFile),
              ...saveKeymap,
              indentUnit.of("  "),
            ]}
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              dropCursor: false,
              allowMultipleSelections: false,
              indentOnInput: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: true,
              highlightSelectionMatches: false,
              searchKeymap: true,
              tabSize: 2,
            }}
            className="custom-scrollbar"
            height="100vh"
            style={{
              fontSize: "14px",
              fontFamily: "Menlo, Monaco, 'Courier New', monospace",
              fontWeight: 400,
              lineHeight: 1.5,
              height: "100%",
              maxHeight: "100%",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
