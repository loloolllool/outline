import { Hook, PluginManager } from "@server/utils/PluginManager";
import type BaseEmail from "./BaseEmail";
import CollectionCreatedEmail from "./CollectionCreatedEmail";
import CollectionSharedEmail from "./CollectionSharedEmail";
import CommentCreatedEmail from "./CommentCreatedEmail";
import CommentMentionedEmail from "./CommentMentionedEmail";
import CommentResolvedEmail from "./CommentResolvedEmail";
import ConfirmTeamDeleteEmail from "./ConfirmTeamDeleteEmail";
import ConfirmUpdateEmail from "./ConfirmUpdateEmail";
import ConfirmUserDeleteEmail from "./ConfirmUserDeleteEmail";
import DocumentMentionedEmail from "./DocumentMentionedEmail";
import DocumentPublishedOrUpdatedEmail from "./DocumentPublishedOrUpdatedEmail";
import DocumentSharedEmail from "./DocumentSharedEmail";
import ExportFailureEmail from "./ExportFailureEmail";
import ExportSuccessEmail from "./ExportSuccessEmail";
import GroupCommentMentionedEmail from "./GroupCommentMentionedEmail";
import GroupDocumentMentionedEmail from "./GroupDocumentMentionedEmail";
import InviteAcceptedEmail from "./InviteAcceptedEmail";
import InviteEmail from "./InviteEmail";
import InviteReminderEmail from "./InviteReminderEmail";
import SigninEmail from "./SigninEmail";
import WebhookDisabledEmail from "./WebhookDisabledEmail";
import WelcomeEmail from "./WelcomeEmail";

const emails = {
  CollectionCreatedEmail,
  CollectionSharedEmail,
  CommentCreatedEmail,
  CommentMentionedEmail,
  CommentResolvedEmail,
  ConfirmTeamDeleteEmail,
  ConfirmUpdateEmail,
  ConfirmUserDeleteEmail,
  DocumentMentionedEmail,
  DocumentPublishedOrUpdatedEmail,
  DocumentSharedEmail,
  ExportFailureEmail,
  ExportSuccessEmail,
  GroupCommentMentionedEmail,
  GroupDocumentMentionedEmail,
  InviteAcceptedEmail,
  InviteEmail,
  InviteReminderEmail,
  SigninEmail,
  WebhookDisabledEmail,
  WelcomeEmail,
} as unknown as Record<string, typeof BaseEmail<any>>;

PluginManager.getHooks(Hook.EmailTemplate).forEach((hook) => {
  emails[hook.value.name] = hook.value;
});

export default emails;
