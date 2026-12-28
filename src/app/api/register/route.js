import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";
/** Les e-mails SMTP peuvent être lents : on laisse de la marge à la fonction. */
export const maxDuration = 60;

export async function POST(req) {
  try {
    const formData = await req.formData();
    
    // Validate required fields
    const firstName = formData.get('firstName');
    const lastName = formData.get('lastName');
    const gender = formData.get('gender');
    const dateOfBirth = formData.get('dateOfBirth');
    const birthPlace = formData.get('birthPlace');
    const country = formData.get('country');
    
    const idType = formData.get('idType');
    const idNumber = formData.get('idNumber');
    const idIssueDate = formData.get('idIssueDate');
    const idExpiryDate = formData.get('idExpiryDate');

    const phone = formData.get('phone');
    const email = formData.get('email');
    const sessionId = formData.get('sessionId');
    
    const documentFile = formData.get('document');

    const selectedLevelsStr = formData.get('selectedLevels');
    const selectedModulesStr = formData.get('selectedModules');
    const selectedPrepCoursesStr = formData.get('selectedPrepCourses');
    const customDataStr = formData.get('customData');
    const formType = formData.get('formType') || 'SIMPLE'; // SIMPLE ou OSD
    const learnerType = formData.get('learnerType'); // INTERNE ou EXTERNE

    let selectedLevels = [];
    let selectedModules = [];
    let selectedPrepCourses = [];
    let customData = null;
    try {
      selectedLevels = JSON.parse(selectedLevelsStr || "[]");
      selectedModules = JSON.parse(selectedModulesStr || "[]");
      selectedPrepCourses = JSON.parse(selectedPrepCoursesStr || "[]");
      customData = JSON.parse(customDataStr || "{}");
    } catch(e) {}

    if (!firstName || !lastName || !sessionId) {
      return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 });
    }

    if (learnerType !== "INTERNE" && learnerType !== "EXTERNE") {
      return NextResponse.json({ error: "Indiquez si vous êtes apprenant du centre ou candidat externe. Si la question n'apparaît pas, rechargez la page." }, { status: 400 });
    }
    customData = { ...(customData || {}), learnerType };

    if (formType !== "SIMPLE" && formType !== "OSD") {
      return NextResponse.json({ error: "Type de formulaire invalide" }, { status: 400 });
    }

    const formSettings = await prisma.formSettings.findUnique({ where: { id: "global" } });
    if (formSettings && !formSettings.isOpen) {
      return NextResponse.json({ error: "Les inscriptions sont fermées" }, { status: 403 });
    }
    if (formType === "OSD" && formSettings && formSettings.osdFormActive === false) {
      return NextResponse.json({ error: "Le formulaire ÖSD est désactivé" }, { status: 403 });
    }
    if (formType === "SIMPLE" && formSettings && formSettings.simpleFormActive === false) {
      return NextResponse.json({ error: "Le formulaire cours est désactivé" }, { status: 403 });
    }

    const sessionExists = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!sessionExists) {
        return NextResponse.json({ error: "Session invalide" }, { status: 400 });
    }
    if (!(formSettings?.activeSessions ?? []).includes(sessionId)) {
      return NextResponse.json({ error: "Cette session n'est pas ouverte aux inscriptions" }, { status: 403 });
    }
    // Handle document upload once for all candidates
    let documentUrl = null;
    if (documentFile) {
      if (typeof documentFile === 'string' && documentFile.startsWith('data:')) {
        documentUrl = documentFile;
      } else if (documentFile.size > 0 && typeof documentFile.arrayBuffer === 'function') {
        try {
          const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'documents');
          if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

          const fileExtension = documentFile.name.split('.').pop() || 'tmp';
          const fileName = `doc_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExtension}`;
          const filePath = path.join(uploadsDir, fileName);

          const arrayBuffer = await documentFile.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          
          fs.writeFileSync(filePath, buffer);
          documentUrl = `/uploads/documents/${fileName}`;
        } catch (fileErr) {
          console.error("Local file system write failed, falling back to Base64:", fileErr);
          const arrayBuffer = await documentFile.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const mimeType = documentFile.type || "application/octet-stream";
          documentUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
        }
      }
    }

    // Handle dynamic custom files
    for (const key of formData.keys()) {
      if (key.startsWith('customFile_')) {
        const fieldId = key.replace('customFile_', '');
        const cFile = formData.get(key);
        if (cFile) {
          if (typeof cFile === 'string' && cFile.startsWith('data:')) {
            if (!customData) customData = {};
            customData[fieldId] = cFile;
          } else if (cFile.size > 0 && typeof cFile.arrayBuffer === 'function') {
            try {
              const uploadsDirCustom = path.join(process.cwd(), 'public', 'uploads', 'custom');
              if (!fs.existsSync(uploadsDirCustom)) fs.mkdirSync(uploadsDirCustom, { recursive: true });

              const ext = cFile.name.split('.').pop() || 'tmp';
              const cFileName = `custom_${fieldId}_${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
              const cFilePath = path.join(uploadsDirCustom, cFileName);
              
              const arrBuffer = await cFile.arrayBuffer();
              fs.writeFileSync(cFilePath, Buffer.from(arrBuffer));
              
              if (!customData) customData = {};
              customData[fieldId] = `/uploads/custom/${cFileName}`;
            } catch (fileErr) {
              console.error("Local custom file write failed, falling back to Base64:", fileErr);
              const arrBuffer = await cFile.arrayBuffer();
              const buffer = Buffer.from(arrBuffer);
              const mimeType = cFile.type || "application/octet-stream";
              if (!customData) customData = {};
              customData[fieldId] = `data:${mimeType};base64,${buffer.toString('base64')}`;
            }
          }
        }
      }
    }

    // Server-side calculation to prevent manipulation
    const pricings = await prisma.pricing.findMany();
    const { isSessionLevelAllowed } = await import("@/lib/inscription-pricing");
    const dossierLevels = new Set(selectedLevels);
    for (const code of [...selectedModules, ...selectedPrepCourses]) {
      const level = pricings.find((p) => p.code === code)?.level;
      if (level) dossierLevels.add(level);
    }
    selectedLevels = [...dossierLevels];
    if (selectedLevels.length === 0) {
      return NextResponse.json(
        { error: "Choisissez une épreuve ou un cours préparatoire" },
        { status: 400 }
      );
    }
    const invalidLevels = selectedLevels.filter((lvl) => !isSessionLevelAllowed(sessionExists.level, lvl));
    if (invalidLevels.length) {
      return NextResponse.json(
        { error: `Cette session n'accepte que le niveau ${sessionExists.level}` },
        { status: 400 }
      );
    }

    const { sendRegistrationEmail, sendInscriptionSummaryEmail, sendAdminNotificationEmail } = await import("@/lib/email");
    const { resolvePricingLines, isExamenCompletSelected, computeBasketTotal, getInternalDiscount, internalDiscountLine, LEARNER_TYPES } = await import("@/lib/inscription-pricing");
    const { generateInscriptionSummaryBuffer } = await import("@/lib/pdf-inscription");
    const bcrypt = await import("bcryptjs");

    const levelCodes = (lvl) => ({
      modules: selectedModules.filter((code) => pricings.find((p) => p.code === code && p.level === lvl)),
      courses: selectedPrepCourses.filter((code) => pricings.find((p) => p.code === code && p.level === lvl)),
    });
    const toDossier = (c) => ({
      id: c.id,
      candidateNumber: c.candidateNumber,
      level: c.level,
      isComplet: isExamenCompletSelected(pricings, c.level, c.chosenModules || []),
      modules: [
        ...resolvePricingLines(pricings, c.chosenModules || []),
        ...internalDiscountLine(pricings, c.level, c.chosenModules || [], learnerType),
      ],
      prepCourses: resolvePricingLines(pricings, c.prepCourses || []),
      totalAmount: c.totalAmount || 0,
    });
    const buildSummary = (dossiers, extra = {}) => ({
      firstName,
      lastName,
      email,
      phone,
      formType,
      learnerLabel: LEARNER_TYPES[learnerType],
      sessionId,
      sessionTitle: sessionExists.title || "—",
      dossiers,
      // Total = sommes des dossiers persistés (codes hors niveaux sélectionnés exclus)
      totalAmount: dossiers.reduce((sum, d) => sum + (d.totalAmount || 0), 0),
      createdIds: dossiers.map((d) => d.id),
      lmsEmailSent: false,
      pdfEmailed: false,
      ...extra,
    });

    // Double envoi (le client réessaie après un délai d'attente) : si le même dossier
    // vient d'être créé, on renvoie le récapitulatif existant sans rien recréer.
    const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
    const identity = [];
    if (email) identity.push({ email: { equals: String(email), mode: "insensitive" } });
    if (idNumber) identity.push({ idNumber: String(idNumber), lastName: { equals: String(lastName), mode: "insensitive" } });
    if (identity.length) {
      const recent = await prisma.candidate.findMany({
        where: {
          sessionId,
          formType,
          level: { in: selectedLevels },
          createdAt: { gte: new Date(Date.now() - 30 * 60 * 1000) },
          OR: identity,
        },
        orderBy: { createdAt: "desc" },
      });
      const matches = selectedLevels.map((lvl) => {
        const { modules, courses } = levelCodes(lvl);
        return recent.find((c) => c.level === lvl
          && c.customData?.learnerType === learnerType
          && sameSet(c.chosenModules || [], modules)
          && sameSet(c.prepCourses || [], courses));
      });
      if (matches.every(Boolean)) {
        const summary = buildSummary(matches.map(toDossier), { duplicate: true });
        return NextResponse.json({ success: true, createdIds: summary.createdIds, summary });
      }
    }

    // Génération du mot de passe LMS (unique pour tous les niveaux de ce candidat)
    const generateLmsPassword = () => {
      const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      const lower = 'abcdefghjkmnpqrstuvwxyz';
      const digits = '23456789';
      const special = '@#!';
      const all = upper + lower + digits + special;
      let pwd = upper[Math.floor(Math.random() * upper.length)]
              + lower[Math.floor(Math.random() * lower.length)]
              + digits[Math.floor(Math.random() * digits.length)]
              + special[Math.floor(Math.random() * special.length)];
      for (let i = 0; i < 5; i++) pwd += all[Math.floor(Math.random() * all.length)];
      return pwd.split('').sort(() => Math.random() - 0.5).join('');
    };
    const lmsPasswordClear = generateLmsPassword();
    const lmsPasswordHash = await bcrypt.default.hash(lmsPasswordClear, 10);

    /** Plus grand numéro SMD-xxxxxx en base (les suppressions ne créent pas de collision). */
    const readLastNumber = async () => {
      const last = await prisma.candidate.findFirst({
        where: { candidateNumber: { startsWith: "SMD-" } },
        orderBy: { candidateNumber: "desc" },
        select: { candidateNumber: true },
      });
      const match = last?.candidateNumber?.match(/SMD-(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    };
    const newConsultationCode = () => Math.random().toString(36).substring(2, 8).toUpperCase().padEnd(6, "X");

    const created = [];
    let lastNumber = await readLastNumber();

    for (const lvl of selectedLevels) {
      const { modules: lvlModules, courses: lvlCourses } = levelCodes(lvl);
      const partialTotal = computeBasketTotal(pricings, lvlModules, lvlCourses)
        - getInternalDiscount(pricings, lvl, lvlModules, learnerType);

      // Deux inscriptions simultanées peuvent viser le même numéro : en cas de conflit
      // sur un champ unique, on relit le dernier numéro et on réessaie.
      let candidate = null;
      for (let attempt = 0; attempt < 6 && !candidate; attempt += 1) {
        const candidateNumber = `SMD-${String(lastNumber + 1).padStart(6, "0")}`;
        try {
          candidate = await prisma.candidate.create({
            data: {
              firstName, lastName, gender,
              dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
              birthPlace, country,
              idType, idNumber,
              idIssueDate: idIssueDate ? new Date(idIssueDate) : null,
              idExpiryDate: idExpiryDate ? new Date(idExpiryDate) : null,
              phone, email, sessionId, documentUrl,
              level: lvl,
              chosenModules: lvlModules,
              prepCourses: lvlCourses,
              totalAmount: partialTotal,
              candidateNumber,
              consultationCode: newConsultationCode(),
              status: "PENDING",
              customData,
              formType,        // SIMPLE ou OSD
              lmsPassword: lmsPasswordHash, // Mot de passe hashé
            },
          });
          lastNumber += 1;
        } catch (e) {
          if (e?.code !== "P2002" || attempt === 5) throw e;
          lastNumber = Math.max(lastNumber + 1, await readLastNumber());
        }
      }
      created.push(candidate);
    }

    const dossiers = created.map(toDossier);
    const summary = buildSummary(dossiers);

    // Les e-mails partent en parallèle : envoyés un par un, ils pouvaient dépasser le délai
    // de la fonction Vercel alors que l'inscription était déjà enregistrée.
    const tasks = [];
    if (email) {
      created.forEach((c, index) => {
        const pwdToSend = index === 0 ? lmsPasswordClear : null;
        tasks.push(
          sendRegistrationEmail({ ...c, formType }, pwdToSend)
            .then((sent) => { if (sent && pwdToSend) summary.lmsEmailSent = true; })
            .catch((e) => console.error("Erreur envoi mail welcome:", e))
        );
      });
      // PDF récapitulatif → étudiant (To) + équipe en BCC via getInscriptionPdfTeamEmails().
      tasks.push(
        generateInscriptionSummaryBuffer(summary)
          .then((pdfBuffer) => sendInscriptionSummaryEmail(summary, pdfBuffer))
          .then((pdfSent) => { summary.pdfEmailed = !!pdfSent; })
          .catch((e) => console.error("Erreur génération/envoi PDF récapitulatif inscription:", e))
      );
    }

    // Créer des notifications dans le tableau de bord pour TOUS les admins
    tasks.push(
      import("@/lib/notifications")
        .then(({ createAdminNotification }) => createAdminNotification({
          title: "Nouvelle pré-inscription " + (selectedLevels.length > 1 ? "Multi-Niveaux" : ""),
          message: `${firstName} ${lastName} vient de s'inscrire pour : ${selectedLevels.join(', ')}.`,
          type: "SUCCESS",
        }))
        .catch((e) => console.error("Erreur création notification dashboard admin:", e))
    );

    // Notification email admins (flux existant, distinct du BCC équipe du PDF)
    tasks.push(
      sendAdminNotificationEmail(
        { firstName, lastName, email, phone, formType, sessionId },
        selectedLevels,
        pricings
      ).catch((e) => console.error("Erreur notification email admin:", e))
    );

    await Promise.allSettled(tasks);
    const createdIds = summary.createdIds;

    return NextResponse.json({ success: true, createdIds, summary });
  } catch (err) {
    console.error("Erreur inscription:", err);
    return NextResponse.json({ error: "Erreur lors de l'inscription" }, { status: 500 });
  }
}
