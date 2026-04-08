import { Hook, PluginManager } from "@server/utils/PluginManager";
import type { BaseTask } from "./base/BaseTask";
import APIImportTask from "./APIImportTask";
import CacheIssueSourcesTask from "./CacheIssueSourcesTask";
import CleanupDeletedDocumentsTask from "./CleanupDeletedDocumentsTask";
import CleanupDeletedTeamsTask from "./CleanupDeletedTeamsTask";
import CleanupDeletedTeamTask from "./CleanupDeletedTeamTask";
import CleanupDemotedUserTask from "./CleanupDemotedUserTask";
import CleanupDynamicOAuthClientsTask from "./CleanupDynamicOAuthClientsTask";
import CleanupExpiredAttachmentsTask from "./CleanupExpiredAttachmentsTask";
import CleanupExpiredFileOperationsTask from "./CleanupExpiredFileOperationsTask";
import CleanupOAuthAuthorizationCodeTask from "./CleanupOAuthAuthorizationCodeTask";
import CleanupOldEventsTask from "./CleanupOldEventsTask";
import CleanupOldImportsTask from "./CleanupOldImportsTask";
import CleanupOldNotificationsTask from "./CleanupOldNotificationsTask";
import CollectionAddUserNotificationsTask from "./CollectionAddUserNotificationsTask";
import CollectionCreatedNotificationsTask from "./CollectionCreatedNotificationsTask";
import CollectionSubscriptionRemoveUserTask from "./CollectionSubscriptionRemoveUserTask";
import CommentCreatedNotificationsTask from "./CommentCreatedNotificationsTask";
import CommentUpdatedNotificationsTask from "./CommentUpdatedNotificationsTask";
import DeleteAttachmentTask from "./DeleteAttachmentTask";
import DetachDraftsFromCollectionTask from "./DetachDraftsFromCollectionTask";
import DocumentAddGroupNotificationsTask from "./DocumentAddGroupNotificationsTask";
import DocumentAddUserNotificationsTask from "./DocumentAddUserNotificationsTask";
import DocumentImportTask from "./DocumentImportTask";
import DocumentPublishedNotificationsTask from "./DocumentPublishedNotificationsTask";
import DocumentSubscriptionRemoveUserTask from "./DocumentSubscriptionRemoveUserTask";
import DocumentUpdateTextTask from "./DocumentUpdateTextTask";
import EmailTask from "./EmailTask";
import EmptyTrashTask from "./EmptyTrashTask";
import ErrorTimedOutFileOperationsTask from "./ErrorTimedOutFileOperationsTask";
import ErrorTimedOutImportsTask from "./ErrorTimedOutImportsTask";
import ExportDocumentTreeTask from "./ExportDocumentTreeTask";
import ExportHTMLZipTask from "./ExportHTMLZipTask";
import ExportJSONTask from "./ExportJSONTask";
import ExportMarkdownZipTask from "./ExportMarkdownZipTask";
import ExportTask from "./ExportTask";
import GroupMentionedInCommentNotificationsTask from "./GroupMentionedInCommentNotificationsTask";
import ImportJSONTask from "./ImportJSONTask";
import ImportMarkdownZipTask from "./ImportMarkdownZipTask";
import ImportTask from "./ImportTask";
import InviteReminderTask from "./InviteReminderTask";
import ReactionCreatedNotificationsTask from "./ReactionCreatedNotificationsTask";
import ReactionRemovedNotificationsTask from "./ReactionRemovedNotificationsTask";
import RevisionCreatedNotificationsTask from "./RevisionCreatedNotificationsTask";
import UpdateDocumentsPopularityScoreTask from "./UpdateDocumentsPopularityScoreTask";
import UpdateTeamAttachmentsSizeTask from "./UpdateTeamAttachmentsSizeTask";
import UpdateTeamsAttachmentsSizeTask from "./UpdateTeamsAttachmentsSizeTask";
import UploadAttachmentFromUrlTask from "./UploadAttachmentFromUrlTask";
import UploadAttachmentsForImportTask from "./UploadAttachmentsForImportTask";
import UploadIntegrationLogoTask from "./UploadIntegrationLogoTask";
import UploadTeamAvatarTask from "./UploadTeamAvatarTask";
import UploadUserAvatarTask from "./UploadUserAvatarTask";
import ValidateSSOAccessTask from "./ValidateSSOAccessTask";

const tasks = {
  APIImportTask,
  CacheIssueSourcesTask,
  CleanupDeletedDocumentsTask,
  CleanupDeletedTeamsTask,
  CleanupDeletedTeamTask,
  CleanupDemotedUserTask,
  CleanupDynamicOAuthClientsTask,
  CleanupExpiredAttachmentsTask,
  CleanupExpiredFileOperationsTask,
  CleanupOAuthAuthorizationCodeTask,
  CleanupOldEventsTask,
  CleanupOldImportsTask,
  CleanupOldNotificationsTask,
  CollectionAddUserNotificationsTask,
  CollectionCreatedNotificationsTask,
  CollectionSubscriptionRemoveUserTask,
  CommentCreatedNotificationsTask,
  CommentUpdatedNotificationsTask,
  DeleteAttachmentTask,
  DetachDraftsFromCollectionTask,
  DocumentAddGroupNotificationsTask,
  DocumentAddUserNotificationsTask,
  DocumentImportTask,
  DocumentPublishedNotificationsTask,
  DocumentSubscriptionRemoveUserTask,
  DocumentUpdateTextTask,
  EmailTask,
  EmptyTrashTask,
  ErrorTimedOutFileOperationsTask,
  ErrorTimedOutImportsTask,
  ExportDocumentTreeTask,
  ExportHTMLZipTask,
  ExportJSONTask,
  ExportMarkdownZipTask,
  ExportTask,
  GroupMentionedInCommentNotificationsTask,
  ImportJSONTask,
  ImportMarkdownZipTask,
  ImportTask,
  InviteReminderTask,
  ReactionCreatedNotificationsTask,
  ReactionRemovedNotificationsTask,
  RevisionCreatedNotificationsTask,
  UpdateDocumentsPopularityScoreTask,
  UpdateTeamAttachmentsSizeTask,
  UpdateTeamsAttachmentsSizeTask,
  UploadAttachmentFromUrlTask,
  UploadAttachmentsForImportTask,
  UploadIntegrationLogoTask,
  UploadTeamAvatarTask,
  UploadUserAvatarTask,
  ValidateSSOAccessTask,
} as unknown as Record<string, typeof BaseTask>;

PluginManager.getHooks(Hook.Task).forEach((hook) => {
  tasks[hook.value.name] = hook.value;
});

export default tasks;
