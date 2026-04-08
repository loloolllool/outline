import * as React from "react";
import styled from "styled-components";
import { s } from "../../styles";
import type { EmbedProps as Props } from ".";

type DocumentResult = {
  id: string;
  title: string;
  emoji: string | null;
  text: string;
  updatedAt: string;
  createdBy: {
    name: string;
  };
  collection?: {
    name: string;
  };
};

/**
 * An embed component that fetches and displays a random document
 * from the current Outline workspace.
 */
function OutlineRandom({ isSelected, ...props }: Props) {
  const [doc, setDoc] = React.useState<DocumentResult | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchRandom = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/documents.list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          sort: "updatedAt",
          direction: "DESC",
          limit: 50,
        }),
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const json = await res.json();
      const docs = json.data as DocumentResult[];

      if (docs.length === 0) {
        setError("No documents found");
        return;
      }

      const random = docs[Math.floor(Math.random() * docs.length)];
      setDoc(random);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchRandom();
  }, [fetchRandom]);

  const snippet = doc?.text?.replace(/^#.*\n/, "").trim().slice(0, 140);
  const timeAgo = doc?.updatedAt
    ? formatTimeAgo(new Date(doc.updatedAt))
    : "";

  return (
    <Card $isSelected={isSelected} style={props.style}>
      <Header>
        <Label>Random document, from code</Label>
        <ShuffleButton onClick={fetchRandom} title="Shuffle">
          ↻
        </ShuffleButton>
      </Header>

      {loading && <Status>Loading…</Status>}
      {error && <Status>⚠ {error}</Status>}
      {!loading && doc && (
        <Content>
          <Title>
            {doc.emoji && <Emoji>{doc.emoji}</Emoji>}
            <TitleLink href={`/doc/${doc.id}`}>{doc.title}</TitleLink>
          </Title>
          {doc.collection && <Collection>{doc.collection.name}</Collection>}
          {snippet && <Snippet>{snippet}…</Snippet>}
          <Meta>
            {doc.createdBy?.name} · {timeAgo}
          </Meta>
        </Content>
      )}
    </Card>
  );
}

/**
 * Format a date as a relative time string.
 *
 * @param date - the date to format.
 * @returns a human readable relative time string.
 */
function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) {
    return "just now";
  }
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    return `${m}m ago`;
  }
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    return `${h}h ago`;
  }
  const d = Math.floor(seconds / 86400);
  return `${d}d ago`;
}

const Card = styled.div<{ $isSelected: boolean }>`
  border: 2px solid
    ${(props) => (props.$isSelected ? props.theme.accent : props.theme.divider)};
  border-radius: 8px;
  padding: 16px;
  background: ${s("background")};
  font-family: ${s("fontFamily")};
  width: 100%;
  box-sizing: border-box;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const Label = styled.span`
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${s("textTertiary")};
  font-weight: 600;
`;

const ShuffleButton = styled.button`
  background: ${s("secondaryBackground")};
  border: 1px solid ${s("divider")};
  border-radius: 6px;
  padding: 4px 10px;
  cursor: pointer;
  font-size: 16px;
  color: ${s("textSecondary")};
  line-height: 1;

  &:hover {
    background: ${s("background")};
    color: ${s("text")};
  }
`;

const Status = styled.div`
  color: ${s("textTertiary")};
  font-size: 13px;
  padding: 8px 0;
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Title = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 600;
  color: ${s("text")};
`;

const Emoji = styled.span`
  font-size: 20px;
`;

const TitleLink = styled.a`
  color: inherit;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const Collection = styled.span`
  font-size: 12px;
  color: ${s("textTertiary")};
`;

const Snippet = styled.p`
  font-size: 13px;
  color: ${s("textSecondary")};
  margin: 4px 0 0;
  line-height: 1.5;
  white-space: normal;
`;

const Meta = styled.div`
  font-size: 12px;
  color: ${s("textTertiary")};
  margin-top: 4px;
`;

export default OutlineRandom;
