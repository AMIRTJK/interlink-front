import { tokenControl } from "@shared/lib";
import { BlockErrorFallback } from "@shared/ui";
import { getNotebookService } from "../service/notebookService";
import { TEXTS } from "../texts";
import { NotebookScreen } from "./NotebookScreen";

/** «Мои заметки» в виде блокнота с разделами и страницами. */
export const Notebook = () => {
  const userId = tokenControl.getUserId();
  if (!userId) {
    return <BlockErrorFallback title={TEXTS.noUser} description={TEXTS.noUserHint} />;
  }
  return (
    <NotebookScreen
      key={userId}
      userId={userId}
      service={getNotebookService(userId)}
    />
  );
};
