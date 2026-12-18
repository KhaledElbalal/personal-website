import { experience } from "./documents/experience";
import { post } from "./documents/post";
import { skill } from "./documents/skill";
import { callout } from "./objects/callout";
import { code, codeTabs } from "./objects/code";
import { dataTable } from "./objects/dataTable";
import { diagram } from "./objects/diagram";
import { walkthrough } from "./objects/walkthrough";
import { qualificationsPage } from "./singletons/qualificationsPage";
import { siteSettings } from "./singletons/siteSettings";

export const schemaTypes = [
  post,
  experience,
  skill,
  siteSettings,
  qualificationsPage,
  diagram,
  code,
  codeTabs,
  callout,
  walkthrough,
  dataTable,
];
