import { buildUser, buildWebhookSubscription } from "@server/test/factories";
import type { UserEvent } from "@server/types";
import DeliverWebhookTask from "../tasks/DeliverWebhookTask";
import WebhookProcessor from "./WebhookProcessor";

vi.mock("../tasks/DeliverWebhookTask");
const ip = "127.0.0.1";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("WebhookProcessor", () => {
  it("it schedules a delivery for the event", async () => {
    const subscription = await buildWebhookSubscription({
      url: "http://example.com",
      events: ["*"],
    });
    const signedInUser = await buildUser({ teamId: subscription.teamId });
    const processor = new WebhookProcessor();

    const event: UserEvent = {
      name: "users.signin",
      userId: signedInUser.id,
      teamId: subscription.teamId,
      actorId: signedInUser.id,
      ip,
    };

    await processor.perform(event);

    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalled();
    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalledWith({
      event,
      subscriptionId: subscription.id,
    });
  });

  it("not schedule a delivery when not subscribed to event", async () => {
    const subscription = await buildWebhookSubscription({
      url: "http://example.com",
      events: ["users.create"],
    });
    const signedInUser = await buildUser({ teamId: subscription.teamId });
    const processor = new WebhookProcessor();
    const event: UserEvent = {
      name: "users.signin",
      userId: signedInUser.id,
      teamId: subscription.teamId,
      actorId: signedInUser.id,
      ip,
    };

    await processor.perform(event);

    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalledTimes(0);
  });

  it("it schedules a delivery for the event for each subscription", async () => {
    const subscription = await buildWebhookSubscription({
      url: "http://example.com",
      events: ["*"],
    });
    const subscriptionTwo = await buildWebhookSubscription({
      url: "http://example.com",
      teamId: subscription.teamId,
      events: ["*"],
    });
    const signedInUser = await buildUser({ teamId: subscription.teamId });
    const processor = new WebhookProcessor();

    const event: UserEvent = {
      name: "users.signin",
      userId: signedInUser.id,
      teamId: subscription.teamId,
      actorId: signedInUser.id,
      ip,
    };

    await processor.perform(event);

    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalled();
    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalledTimes(2);
    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalledWith({
      event,
      subscriptionId: subscription.id,
    });
    expect(
      vi.mocked(DeliverWebhookTask.prototype.schedule)
    ).toHaveBeenCalledWith({
      event,
      subscriptionId: subscriptionTwo.id,
    });
  });
});
