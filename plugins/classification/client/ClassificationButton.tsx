import { observer } from "mobx-react";
import { ShieldIcon } from "outline-icons";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import styled, { useTheme } from "styled-components";
import { hover } from "@shared/styles";
import NudeButton from "~/components/NudeButton";
import Tooltip from "~/components/Tooltip";
import { MenuProvider } from "~/components/primitives/Menu/MenuContext";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuButton,
} from "~/components/primitives/Menu";
import { client } from "~/utils/ApiClient";
import usePolicy from "~/hooks/usePolicy";
import useStores from "~/hooks/useStores";
import {
  ClassificationLevel,
  classificationColors,
} from "../shared/types";

interface Props {
  documentId: string;
}

/** Button to display and control document classification level. */
function ClassificationButton({ documentId }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { documents } = useStores();
  const document = documents.get(documentId);
  const can = usePolicy(documentId);
  const [level, setLevel] = useState<ClassificationLevel | null>(null);
  const [loading, setLoading] = useState(true);

  const classificationLabels: Record<ClassificationLevel, string> = {
    [ClassificationLevel.Public]: t("Public"),
    [ClassificationLevel.Internal]: t("Internal"),
    [ClassificationLevel.Restricted]: t("Restricted"),
    [ClassificationLevel.Secret]: t("Secret"),
  };

  useEffect(() => {
    let cancelled = false;

    async function fetchClassification() {
      try {
        const res = await client.post("/classification.info", {
          documentId,
        });
        if (!cancelled && res.data) {
          setLevel(res.data.level);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchClassification();
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  const handleSelect = useCallback(
    async (selectedLevel: ClassificationLevel) => {
      setLevel(selectedLevel);
      await client.post("/classification.update", {
        documentId,
        level: selectedLevel,
      });
    },
    [documentId]
  );

  const handleRemove = useCallback(async () => {
    setLevel(null);
    await client.post("/classification.delete", { documentId });
  }, [documentId]);

  if (loading || !document) {
    return null;
  }

  const color = level ? classificationColors[level] : theme.textTertiary;
  const label = level ? classificationLabels[level] : t("Classify");

  return (
    <MenuProvider variant="dropdown">
      <Menu>
        <Tooltip content={label} placement="bottom" delay={500}>
          <MenuTrigger>
            <StyledButton aria-label={t("Document classification")}>
              <AnimatedShield size={20} color={color} />
            </StyledButton>
          </MenuTrigger>
        </Tooltip>
        <MenuContent align="start">
          {Object.values(ClassificationLevel).map((cl) => (
            <MenuButton
              key={cl}
              label={classificationLabels[cl]}
              selected={level === cl}
              icon={
                <ShieldIcon
                  size={18}
                  color={classificationColors[cl]}
                />
              }
              disabled={!can.update}
              onClick={() => handleSelect(cl)}
            />
          ))}
          {level && (
            <MenuButton
              label={t("Remove classification")}
              disabled={!can.update}
              onClick={handleRemove}
            />
          )}
        </MenuContent>
      </Menu>
    </MenuProvider>
  );
}

const StyledButton = styled(NudeButton)`
  width: 24px;
  height: 24px;
`;

const AnimatedShield = styled(ShieldIcon)`
  flex-shrink: 0;
  transition: all 100ms ease-in-out;

  &: ${hover} {
    transform: scale(1.1);
  }
  &:active {
    transform: scale(0.95);
  }

  @media print {
    display: none;
  }
`;

export default observer(ClassificationButton);
