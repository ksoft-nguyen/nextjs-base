import OverviewCommon from "../components/ItemPage/OverviewCommon";
import { itemsItems } from "../constants";

export const metadata = {
  title: 'Quản lý',
};
function Management() {
  return <OverviewCommon items={itemsItems} />;
}

export default Management;
