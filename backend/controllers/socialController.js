import { randomBytes } from "node:crypto";
import { prisma } from "../prisma.js";
import { cleanText, safeError } from "../lib/validation.js";
import { ensureUser } from "../services/userService.js";

const includePlan = { creator: { select: { id: true, name: true, image: true } }, movie: true, show: true, participants: { include: { user: { select: { id: true, name: true, image: true } } } }, votes: true };

const canAccess = (plan, userId) => plan.creatorId === userId || plan.participants.some((participant) => participant.userId === userId);

export const createPlan = async (req, res) => {
  try {
    await ensureUser(req.userId);
    const title = cleanText(req.body.title, 120);
    if (title.length < 3) return res.status(400).json({ success: false, message: "Plan title is required" });
    const inviteCode = randomBytes(5).toString("hex");
    const plan = await prisma.watchPartyPlan.create({
      data: { creatorId: req.userId, inviteCode, title, movieId: req.body.movieId || null, showId: req.body.showId || null, options: req.body.options || undefined, participants: { create: { userId: req.userId } } },
      include: includePlan,
    });
    return res.status(201).json({ success: true, plan, invitePath: `/watch-party/${inviteCode}` });
  } catch (error) { return safeError(res, error, "Unable to create watch party"); }
};

export const getPlan = async (req, res) => {
  try {
    const plan = await prisma.watchPartyPlan.findUnique({ where: { inviteCode: req.params.code }, include: includePlan });
    if (!plan) return res.status(404).json({ success: false, message: "Watch party not found" });
    return res.json({ success: true, plan, results: tallyVotes(plan.votes) });
  } catch (error) { return safeError(res, error, "Unable to load watch party"); }
};

export const joinPlan = async (req, res) => {
  try {
    await ensureUser(req.userId);
    const plan = await prisma.watchPartyPlan.findUnique({ where: { inviteCode: req.params.code } });
    if (!plan) return res.status(404).json({ success: false, message: "Watch party not found" });
    await prisma.watchPartyParticipant.upsert({ where: { planId_userId: { planId: plan.id, userId: req.userId } }, update: {}, create: { planId: plan.id, userId: req.userId } });
    return res.json({ success: true });
  } catch (error) { return safeError(res, error, "Unable to join watch party"); }
};

export const votePlan = async (req, res) => {
  try {
    const category = cleanText(req.body.category, 30).toUpperCase();
    const value = cleanText(req.body.value, 150);
    if (!category || !value) return res.status(400).json({ success: false, message: "Vote category and value are required" });
    const plan = await prisma.watchPartyPlan.findUnique({ where: { inviteCode: req.params.code }, include: { participants: true } });
    if (!plan || !canAccess(plan, req.userId)) return res.status(403).json({ success: false, message: "Join this plan before voting" });
    const vote = await prisma.watchPartyVote.upsert({ where: { planId_userId_category: { planId: plan.id, userId: req.userId, category } }, update: { value }, create: { planId: plan.id, userId: req.userId, category, value } });
    return res.json({ success: true, vote });
  } catch (error) { return safeError(res, error, "Unable to save vote"); }
};

const tallyVotes = (votes) => Object.fromEntries([...new Set(votes.map((vote) => vote.category))].map((category) => {
  const counts = votes.filter((vote) => vote.category === category).reduce((acc, vote) => ({ ...acc, [vote.value]: (acc[vote.value] || 0) + 1 }), {});
  const winner = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || null;
  return [category, { winner, counts }];
}));

export const finalizePlan = async (req, res) => {
  try {
    const plan = await prisma.watchPartyPlan.findUnique({ where: { inviteCode: req.params.code }, include: { votes: true } });
    if (!plan || plan.creatorId !== req.userId) return res.status(403).json({ success: false, message: "Only the organizer can finalize this plan" });
    const results = tallyVotes(plan.votes);
    const updated = await prisma.watchPartyPlan.update({ where: { id: plan.id }, data: { status: "FINALIZED", finalizedAt: new Date(), options: { ...(plan.options || {}), results } } });
    return res.json({ success: true, plan: updated, results });
  } catch (error) { return safeError(res, error, "Unable to finalize watch party"); }
};
