import { Box } from "@mui/material";
import { getJson } from "pankosmia-lib/http";
import { doI18n } from "pankosmia-lib/i18n";
import {
  PanAdvancedDialog,
  PanDialogActionsArray,
  PanRepoInfo,
  i18nContext,
  debugContext,
  Header,
} from "pankosmia-rcl";

import { useContext, useEffect, useState } from "react";

export default function AboutRepo() {
  const { i18nRef } = useContext(i18nContext);
  const { debugRef } = useContext(debugContext);
  const t = (key) => doI18n(key, i18nRef.current);

  const [open, setOpen] = useState(true);
  const [repoData, setRepoData] = useState(null); // null while loading

  // #/...?repoPath=...&returnTypePage=...
  const hash = window.location.hash;
  const queryString = hash.includes("?") ? hash.split("?")[1] : "";
  const params = new URLSearchParams(queryString);
  const returnType = params.get("returnTypePage");
  const path = params.get("repoPath");

  const getProjectSummary = async () => {
    const response = await getJson(
      `/api/burrito/metadata/summary/${path}`,
      debugRef.current,
    );
    if (response.ok) {
      setRepoData({ ...response.json, path, local_path: path });
    } else {
      console.error(t("pages:core-contenthandler-generic:error_data"));
    }
  };

  useEffect(() => {
    if (path) getProjectSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => {
      window.location.href =
        returnType === "dashboard" ? "/clients/main" : "/clients/content";
    });
  };

  // Title: "About <origin> - <name>"
  // origin is "Local project" / "Local resource", or "<owner> (<host>)"
  const [host, owner] = path?.split("/") ?? [];
  const originLabel = path?.startsWith("_local_/_sideloaded_")
    ? t("pages:core-contenthandler-generic:local_resource")
    : path?.startsWith("_local_")
      ? t("pages:core-contenthandler-generic:local_project")
      : `${owner} (${host})`;
  const titleLabel = `${t("pages:core-contenthandler-generic:about_document")} ${
    repoData ? `${originLabel} - ${repoData.name}` : ""
  }`;

  return (
    <Box>
      <Box
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%",
          backgroundSize: "cover",
          backgroundPosition: "center",
          zIndex: -1,
          backgroundImage:
            'url("/api/app-resources/pages/content/background_blur.png")',
          backgroundRepeat: "no-repeat",
          backdropFilter: "blur(3px)",
        }}
      />
      <Header
        titleKey={
          returnType === "dashboard"
            ? "pages:core-dashboard:title"
            : "pages:core-contenthandler-generic:title"
        }
        currentId="content"
        requireNet={false}
      />

      <PanAdvancedDialog
        titleLabel={titleLabel}
        isOpen={open}
        closeFn={handleClose}
        actionsButtonArray={PanDialogActionsArray({
          onlyCloseButton: true,
          closeFn: handleClose,
          closeLabel: t("pages:core-contenthandler-generic:close"),
        })}
      >
        <PanRepoInfo
          repoSummary={repoData}
          defaultEditMode={false}
          // reload from the server after a save (fresh generated_date, etc.)
          onSaved={() => getProjectSummary()}
        />
      </PanAdvancedDialog>
    </Box>
  );
}
