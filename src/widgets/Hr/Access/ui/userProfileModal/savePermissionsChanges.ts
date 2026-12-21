import { samePermList } from "./userProfileModalLib";
import type { useUserProfileMutations } from "./useUserProfileMutations";

type TMutations = ReturnType<typeof useUserProfileMutations>;


interface IProps {
  serverDirect: string[];
  serverDenied: string[];
  direct: string[];
  denied: string[];
  updateDirectM: TMutations["updateDirectM"];
  updateDeniedM: TMutations["updateDeniedM"];
  onClose: () => void;
  onSynced: () => void;
}

export function savePermissionsChanges({
  serverDirect,
  serverDenied,
  direct,
  denied,
  updateDirectM,
  updateDeniedM,
  onClose,
  onSynced,
}: IProps) {
  const directChanged = !samePermList(serverDirect, direct);
  const deniedChanged = !samePermList(serverDenied, denied);

  if (!directChanged && !deniedChanged) {
    onClose();
    return;
  }

  const finish = () => {
    onSynced();
    onClose();
  };

  if (directChanged && deniedChanged) {
    updateDirectM.mutate(
      { permissions: direct },
      {
        onSuccess: () => {
          updateDeniedM.mutate({ permissions: denied }, { onSuccess: finish });
        },
      },
    );
  } else if (directChanged) {
    updateDirectM.mutate({ permissions: direct }, { onSuccess: finish });
  } else {
    updateDeniedM.mutate({ permissions: denied }, { onSuccess: finish });
  }
}
