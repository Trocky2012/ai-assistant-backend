const Repo = require("../Repository/AiProfileRepository");

const DefaultPrompt = require("../../Prompts/DefaultPrompt");
const ExperiencePrompt = require("../../Prompts/ExperiencePrompt");
const ProjectsPrompt = require("../../Prompts/ProjectsPrompt");
const StrengthsPrompt = require("../../Prompts/StrengthsPrompt");
const TechPrompt = require("../../Prompts/TechPrompt");
const EducationPrompt = require("../../Prompts/EducationPrompt");

class AiPromptsConnector {
  static async getContext({ userMessage }) {
    const message = (userMessage || "").toLowerCase();

    // 🔥 Load everything once
    const data = {
      basics: await Repo.getBasics(),
      experiences: await Repo.getExperiences(),
      projects: await Repo.getProjects(),
      strengths: await Repo.getStrengths(),
      education: await Repo.getEducation()
    };

    if (this.isExperienceRelated(message)) {
      return ExperiencePrompt(data);
    }

    if (this.isProjectRelated(message)) {
      return ProjectsPrompt(data);
    }

    if (this.isStrengthRelated(message)) {
      return StrengthsPrompt(data);
    }

    if (this.isTechRelated(message)) {
      return TechPrompt(data);
    }

    if (this.isEducationRelated(message)) {
      return EducationPrompt(data);
    }

    return DefaultPrompt(data);
  }

  static isExperienceRelated(m) {
    return [
      "experience",
      "background",
      "career",
      "worked",
      "work",
      "professional",
      "role",
      "roles",
      "position",
      "positions",
      "job",
      "employment",
      "history",
      "past",
      "responsibilities"
    ].some(k => m.includes(k));
  }

  static isProjectRelated(m) {
    return [
      "project",
      "projects",
      "portfolio",
      "built",
      "build",
      "developed",
      "development",
      "created",
      "worked on",
      "application",
      "applications",
      "product",
      "products",
      "system",
      "platform"
    ].some(k => m.includes(k));
  }

  static isStrengthRelated(m) {
    return [
      "strength",
      "strengths",
      "skills",
      "skill",
      "expertise",
      "capabilities",
      "competencies",
      "good at",
      "strong in",
      "hire",
      "hiring",
      "fit",
      "why",
      "value",
      "qualities"
    ].some(k => m.includes(k));
  }

  static isTechRelated(m) {
    return [
      "tech",
      "technology",
      "technologies",
      "stack",
      "tools",
      "framework",
      "frameworks",
      "react",
      "node",
      "nodejs",
      "backend",
      "frontend",
      "full stack",
      "api",
      "architecture",
      "infrastructure"
    ].some(k => m.includes(k));
  }

  static isEducationRelated(m) {
    return [
      "education",
      "degree",
      "degrees",
      "study",
      "studies",
      "studied",
      "certificate",
      "certification",
      "course",
      "courses",
      "training",
      "university",
      "college",
      "school"
    ].some(k => m.includes(k));
  }

}

module.exports = AiPromptsConnector;
