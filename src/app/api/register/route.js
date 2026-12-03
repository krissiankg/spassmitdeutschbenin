import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";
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

    // We split into multiple Candidate rows (One per selectedLevel)
    const createdIds = [];
    
    // We compute the total basket price to distribute it or just save the partial on each dossier.
    // Let's attach the total basket size only on the first dossier? Or calculate the true cost of just that level.
    // Easiest is to calculate the cost matching the level.
    
    // Trouver le numéro de candidat le plus élevé en base de données pour éviter les collisions en cas de suppressions
    let lastNumber = 0;
    const lastCandidate = await prisma.candidate.findFirst({
      where: {
        candidateNumber: {
          startsWith: "SMD-"
        }
      },
      orderBy: {
        candidateNumber: 'desc'
      },
      select: {
        candidateNumber: true
      }
    });
    if (lastCandidate) {
      const match = lastCandidate.candidateNumber.match(/SMD-(\d+)/);
      if (match) {
        lastNumber = parseInt(match[1], 10);
      }
    }
    const { sendRegistrationEmail, sendInscriptionSummaryEmail } = await import("@/lib/email");
    const { resolvePricingLines, isExamenCompletSelected, computeBasketTotal } = await import("@/lib/inscription-pricing");
    // isSessionLevelAllowed déjà importé plus haut pour la validation session
    const { generateInscriptionSummaryBuffer } = await import("@/lib/pdf-inscription");
    const bcrypt = await import("bcryptjs");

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

    const dossiers = [];
    let lmsEmailSent = false;

    for (const lvl of selectedLevels) {
       // Filter modules/courses belonging to this specific level
       const lvlModules = selectedModules.filter(mCode => pricings.find(p => p.code === mCode && p.level === lvl));
       const lvlCourses = selectedPrepCourses.filter(cCode => pricings.find(p => p.code === cCode && p.level === lvl));
       const partialTotal = computeBasketTotal(pricings, lvlModules, lvlCourses);

       lastNumber++;
       const candidateNumber = `SMD-${lastNumber.toString().padStart(6, '0')}`;
       
       let consultationCode = "";
       let isCodeUnique = false;
       while (!isCodeUnique) {
         consultationCode = Math.random().toString(36).substring(2, 8).toUpperCase();
         const existing = await prisma.candidate.findUnique({
           where: { consultationCode }
         });
         if (!existing) {
           isCodeUnique = true;
         }
       }

       const c = await prisma.candidate.create({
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
           consultationCode,
           status: "PENDING",
           customData,
           formType,        // SIMPLE ou OSD
           lmsPassword: lmsPasswordHash // Mot de passe hashé
         }
       });
       createdIds.push(c.id);

       dossiers.push({
         id: c.id,
         candidateNumber,
         level: lvl,
         isComplet: isExamenCompletSelected(pricings, lvl, lvlModules),
         modules: resolvePricingLines(pricings, lvlModules),
         prepCourses: resolvePricingLines(pricings, lvlCourses),
         totalAmount: partialTotal,
       });

       // Envoi email avec identifiants LMS (mot de passe en clair seulement au 1er niveau)
       if (email) {
          try {
            const pwdToSend = createdIds.length === 1 ? lmsPasswordClear : null;
            const sent = await sendRegistrationEmail({ ...c, formType }, pwdToSend);
            if (sent && pwdToSend) lmsEmailSent = true;
          } catch(e) {
            console.error("Erreur envoi mail welcome:", e);
          }
       }
    }

    let sessionTitle = sessionExists.title || "—";
    const summary = {
      firstName,
      lastName,
      email,
      phone,
      formType,
      sessionId,
      sessionTitle,
      dossiers,
      // Total = sommes des dossiers persistés (codes hors niveaux sélectionnés exclus)
      totalAmount: dossiers.reduce((sum, d) => sum + (d.totalAmount || 0), 0),
      createdIds,
      lmsEmailSent,
      pdfEmailed: false,
    };

    // PDF récapitulatif → étudiant (To) + équipe en BCC via getInscriptionPdfTeamEmails().
    // Await SMTP pour que pdfEmailed reflète le résultat réel.
    if (email) {
      try {
        const pdfBuffer = await generateInscriptionSummaryBuffer(summary);
        const pdfSent = await sendInscriptionSummaryEmail(summary, pdfBuffer);
        summary.pdfEmailed = !!pdfSent;
      } catch (e) {
        console.error("Erreur génération/envoi PDF récapitulatif inscription:", e);
        summary.pdfEmailed = false;
      }
    }

    // Créer des notifications dans le tableau de bord pour TOUS les admins
    try {
      const { createAdminNotification } = await import("@/lib/notifications");
      const levelsTitle = selectedLevels.join(', ');
      await createAdminNotification({
        title: "Nouvelle pré-inscription " + (selectedLevels.length > 1 ? "Multi-Niveaux" : ""),
        message: `${firstName} ${lastName} vient de s'inscrire pour : ${levelsTitle}.`,
        type: "SUCCESS"
      });
    } catch (e) {
      console.error("Erreur création notification dashboard admin:", e);
    }

    // Notification email admins (flux existant, distinct du BCC équipe du PDF)
    try {
      const { sendAdminNotificationEmail } = await import("@/lib/email");
      await sendAdminNotificationEmail(
        { firstName, lastName, email, phone, formType, sessionId },
        selectedLevels,
        pricings
      );
    } catch (e) {
      console.error("Erreur notification email admin:", e);
    }

    return NextResponse.json({ success: true, createdIds, summary });
  } catch (err) {
    console.error("Erreur inscription:", err);
    return NextResponse.json({ error: "Erreur lors de l'inscription" }, { status: 500 });
  }
}
