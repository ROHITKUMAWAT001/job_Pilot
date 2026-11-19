import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import type { PolishedResumeData } from "@/lib/ai";

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 36,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#1F2937",
    lineHeight: 1.35,
    backgroundColor: "#FFFFFF",
  },
  header: {
    marginBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 8,
  },
  name: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#5E4CFF",
    marginBottom: 5,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
    fontSize: 8.5,
    color: "#4B5563",
  },
  contactItem: {
    color: "#4B5563",
  },
  contactLink: {
    color: "#5E4CFF",
    textDecoration: "none",
  },
  separator: {
    color: "#9CA3AF",
    marginHorizontal: 3,
  },
  section: {
    marginBottom: 8,
  },
  sectionHeading: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 2,
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 8.5,
    color: "#374151",
    lineHeight: 1.35,
  },
  experienceItem: {
    marginBottom: 6,
  },
  roleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 1.5,
  },
  roleTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  companyName: {
    fontSize: 9,
    color: "#4B5563",
    fontFamily: "Helvetica-Oblique",
  },
  dateRange: {
    fontSize: 8,
    color: "#6B7280",
    textAlign: "right",
  },
  bulletList: {
    marginTop: 2,
    paddingLeft: 6,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 2,
    alignItems: "flex-start",
  },
  bulletSymbol: {
    width: 8,
    fontSize: 8,
    color: "#5E4CFF",
  },
  bulletText: {
    flex: 1,
    fontSize: 8.5,
    color: "#374151",
    lineHeight: 1.3,
  },
  skillsText: {
    fontSize: 8.5,
    color: "#374151",
    lineHeight: 1.4,
  },
  skillsCategory: {
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  educationItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  degreeText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
  },
  institutionText: {
    fontSize: 8.5,
    color: "#4B5563",
  },
  gradYear: {
    fontSize: 8,
    color: "#6B7280",
  },
});

type ResumeDocumentProps = {
  data: PolishedResumeData;
};

export function ResumeDocument({ data }: ResumeDocumentProps) {
  const contactParts: React.ReactNode[] = [];

  if (data.email) {
    contactParts.push(
      <Text key="email" style={styles.contactItem}>
        {data.email}
      </Text>,
    );
  }

  if (data.phone) {
    contactParts.push(
      <Text key="phone" style={styles.contactItem}>
        {data.phone}
      </Text>,
    );
  }

  if (data.location) {
    contactParts.push(
      <Text key="location" style={styles.contactItem}>
        {data.location}
      </Text>,
    );
  }

  if (data.linkedin) {
    const display = data.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, "in/");
    contactParts.push(
      <Link key="linkedin" src={data.linkedin.startsWith("http") ? data.linkedin : `https://${data.linkedin}`} style={styles.contactLink}>
        {display}
      </Link>,
    );
  }

  if (data.portfolio) {
    const display = data.portfolio.replace(/^https?:\/\/(www\.)?/i, "");
    contactParts.push(
      <Link key="portfolio" src={data.portfolio.startsWith("http") ? data.portfolio : `https://${data.portfolio}`} style={styles.contactLink}>
        {display}
      </Link>,
    );
  }

  return (
    <Document title={`${data.fullName || "Resume"} - JobPilot`} author={data.fullName || "Candidate"}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.fullName || "Candidate Name"}</Text>
          {data.currentTitle ? (
            <Text style={styles.title}>{data.currentTitle}</Text>
          ) : null}
          <View style={styles.contactRow}>
            {contactParts.map((part, index) => (
              <React.Fragment key={index}>
                {index > 0 ? <Text style={styles.separator}>•</Text> : null}
                {part}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Executive Summary */}
        {data.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Professional Summary</Text>
            <Text style={styles.summaryText}>{data.summary}</Text>
          </View>
        ) : null}

        {/* Core Competencies / Skills */}
        {data.skills && data.skills.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Skills & Expertise</Text>
            <Text style={styles.skillsText}>{data.skills.join("  •  ")}</Text>
          </View>
        ) : null}

        {/* Work Experience */}
        {data.experiences && data.experiences.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Work Experience</Text>
            {data.experiences.map((exp, index) => (
              <View key={index} style={styles.experienceItem}>
                <View style={styles.roleRow}>
                  <Text style={styles.roleTitle}>
                    {exp.title}
                    {exp.company ? (
                      <Text style={styles.companyName}> — {exp.company}</Text>
                    ) : null}
                  </Text>
                  <Text style={styles.dateRange}>
                    {exp.startDate || ""}
                    {exp.startDate && (exp.endDate || exp.current) ? " – " : ""}
                    {exp.current ? "Present" : exp.endDate || ""}
                  </Text>
                </View>

                {exp.bullets && exp.bullets.length > 0 ? (
                  <View style={styles.bulletList}>
                    {exp.bullets.map((bullet, bulletIdx) => (
                      <View key={bulletIdx} style={styles.bulletRow}>
                        <Text style={styles.bulletSymbol}>•</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Education */}
        {data.education && (data.education.degree || data.education.institution) ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Education</Text>
            <View style={styles.educationItem}>
              <View>
                <Text style={styles.degreeText}>
                  {data.education.degree}
                  {data.education.fieldOfStudy ? ` in ${data.education.fieldOfStudy}` : ""}
                </Text>
                {data.education.institution ? (
                  <Text style={styles.institutionText}>{data.education.institution}</Text>
                ) : null}
              </View>
              {data.education.graduationYear ? (
                <Text style={styles.gradYear}>Class of {data.education.graduationYear}</Text>
              ) : null}
            </View>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
