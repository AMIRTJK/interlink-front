import { useState } from "react";
import { FileText } from "lucide-react";
import { BlockErrorFallback, Loader } from "@shared/ui";
import { cn } from "@shared/lib";
import { COMMON_TEXTS } from "@shared/config";
import { NO_SECTION, type INewPage } from "../lib/pages";
import { useNotebookActions } from "../lib/useNotebookActions";
import { useNotebookData } from "../lib/useNotebookData";
import { useNotebookPlace } from "../lib/useNotebookPlace";
import type { INotebookService } from "../service/notebookService";
import { TEXTS } from "../texts";
import { Notice } from "./common/Notice";
import { FOCUS_RING, QUIET_BUTTON } from "./common/styles";
import { Placeholder } from "./common/Placeholder";
import type { TDialog } from "./dialogs/model";
import { NotebookDialogs } from "./dialogs/NotebookDialogs";
import { PageEditor } from "./editor/PageEditor";
import { NotebookLayout } from "./NotebookLayout";
import { NotebookSheet } from "./NotebookSheet";
import { PagesColumn } from "./pages/PagesColumn";

interface IProps {
  userId: string;
  service: INotebookService;
  hasRegistryNews: boolean;
  onOpenRegistry: () => void;
}

/** Экран блокнота: владеет данными, местом пользователя и открытым окном. */
export const NotebookScreen = ({ userId, service, hasRegistryNews, onOpenRegistry }: IProps) => {
  const [newPage, setNewPage] = useState<INewPage | null>(null);
  const [dialog, setDialog] = useState<TDialog | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const data = useNotebookData(service, newPage);
  const { library, pages, states, storageError } = data;
  const navigation = useNotebookPlace(userId, library, pages, data.isSettled);
  const { place, pane, setPane, openNotebook, openSection, openKey } = navigation;
  const actions = useNotebookActions({
    service,
    removeNote: data.remove,
    setNewPage,
    openKey,
    openNotebook,
    openSection,
  });

  if (data.isError) {
    return (
      <BlockErrorFallback
        title={TEXTS.loadError}
        description={TEXTS.loadErrorHint}
        onRetry={() => void data.refetch()}
      />
    );
  }
  if (!data.isReady || !place) return <Loader />;

  const { page, section } = place;
  const canStore = storageError === null;

  /** Правки ушедшей страницы не сохранились нигде: возвращаем её в список. */
  const reopen = (key: string) => {
    if (!pages.some((item) => item.key === key)) {
      const sectionId = service.autosave.getEntry(key)?.sectionId ?? null;
      setNewPage({ key, sectionId, createdAt: Date.now() });
    }
    openKey(key);
  };

  return (
    <>
      {storageError && (
        <div className="mb-3">
          <Notice
            tone="warning"
            actions={
              <button
                type="button"
                onClick={() => void data.retryStorage()}
                className={cn(QUIET_BUTTON, FOCUS_RING)}
              >
                {COMMON_TEXTS.retry}
              </button>
            }
          >
            {storageError}
          </Notice>
        </div>
      )}
      <NotebookSheet isExpanded={isExpanded} onCollapse={() => setIsExpanded(false)}>
        {(mode) => (
          <NotebookLayout
            mode={mode}
            pane={pane}
            sections={{
              library,
              place,
              canEdit: canStore,
              hasRegistryNews,
              // Новая страница, в которой ничего не написали, при уходе исчезает.
              onSelectNotebook: (id) => {
                setNewPage(null);
                openNotebook(id);
              },
              onSelectSection: (id) => {
                setNewPage(null);
                openSection(place.notebook.id, id);
              },
              onOpenRegistry,
              onDialog: setDialog,
            }}
            pages={
              <PagesColumn
                library={library}
                allPages={pages}
                place={place}
                navigation={navigation}
                onCreate={() =>
                  actions.createPage(section && section.id !== NO_SECTION.id ? section.id : null)
                }
                onOpenPage={(target) => {
                  if (target.key !== newPage?.key) setNewPage(null);
                  navigation.openPage(target);
                }}
                onBack={mode === "narrow" ? () => setPane("sections") : undefined}
              />
            }
            editor={
              page ? (
                <PageEditor
                  key={page.key}
                  service={service}
                  states={states}
                  actions={actions}
                  canStore={canStore}
                  onDialog={setDialog}
                  onOpenKey={reopen}
                  header={{
                    place,
                    page,
                    state: states.get(page.key),
                    isNarrow: mode === "narrow",
                    isExpanded,
                    onToggleExpanded: () => setIsExpanded(!isExpanded),
                    onBack: () => setPane("pages"),
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Placeholder Icon={FileText} title={TEXTS.noPageTitle} hint={TEXTS.noPageHint} />
                </div>
              )
            }
          />
        )}
      </NotebookSheet>
      {dialog && (
        <NotebookDialogs
          dialog={dialog}
          library={library}
          actions={actions}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
};
