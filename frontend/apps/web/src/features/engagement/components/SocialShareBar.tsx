"use client";

import React from "react";
import { useArticleShare } from "../../articles/hooks/useArticleShare";
import { Button, Tooltip } from "@/components/ui";

export interface SocialShareBarProps {
  title: string;
}

export const SocialShareBar: React.FC<SocialShareBarProps> = ({ title }) => {
  const { copied, copyToClipboard, nativeShare } = useArticleShare(title);

  return (
    <div className="flex items-center gap-2">
      <Tooltip content="සමාජ මාධ්‍ය හරහා බෙදාහරින්න (Share via Web Share)">
        <Button
          variant="outline"
          size="sm"
          onClick={nativeShare}
          aria-label="Share article"
        >
          <span aria-hidden="true">📤</span>
          <span>බෙදාහරින්න (Share)</span>
        </Button>
      </Tooltip>

      <Tooltip content={copied ? "සබැඳිය පිටපත් විය!" : "ලිපියේ සබැඳිය පිටපත් කරන්න"}>
        <Button
          variant="outline"
          size="sm"
          onClick={copyToClipboard}
          aria-label="Copy link"
        >
          <span aria-hidden="true">🔗</span>
          <span>{copied ? "පිටපත් විය! (Copied)" : "සබැඳිය පිටපත් (Copy)"}</span>
        </Button>
      </Tooltip>
    </div>
  );
};
