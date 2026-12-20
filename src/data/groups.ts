import { colors } from "../theme";
import type { GroupId, TaskGroup } from "../interfaces/models";

export const GROUPS: TaskGroup[] = [
  {
    id: "office",
    name: "Office Project",
    shortName: "Work",
    icon: "briefcase",
    color: colors.pink,
    tint: colors.pinkSoft,
  },
  {
    id: "personal",
    name: "Personal Project",
    shortName: "Personal",
    icon: "person",
    color: colors.violet,
    tint: colors.violetSoft,
  },
  {
    id: "study",
    name: "Daily Study",
    shortName: "Study",
    icon: "book",
    color: colors.orange,
    tint: colors.orangeSoft,
  },
  {
    id: "workout",
    name: "Daily Workout",
    shortName: "Workout",
    icon: "dumbbell",
    color: colors.yellow,
    tint: colors.yellowSoft,
  },
];

export const groupById = (id: GroupId) =>
  GROUPS.find((g) => g.id === id) ?? GROUPS[0];
