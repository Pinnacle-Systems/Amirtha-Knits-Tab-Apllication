import QualityControlApi from "../services/QualityConntrol";
import LotDetailApi from "../services/LotDetailData";
import { store } from "../store";
export const InvalidateQualityControl = () => {
  store.dispatch(QualityControlApi.util.invalidateTags(["QualityControl"]));
  store.dispatch(LotDetailApi.util.invalidateTags(["LotDetail"]));
};
