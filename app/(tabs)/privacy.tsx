import { ScrollView, View, StyleSheet, Platform } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { DText, DHeading } from "@/components/dyslexic-text";
import { useColors } from "@/hooks/use-colors";

const LAST_UPDATED = "March 23, 2026";

interface PolicySection {
  title: string;
  icon: string;
  content: string;
}

const POLICY_SECTIONS: PolicySection[] = [
  {
    title: "Your Data Stays on Your Device",
    icon: "\u{1F4F1}",
    content:
      "All of your personal data \u2014 check-ins, journal entries, symptoms, tasks, and mood records \u2014 is stored exclusively on your device using local storage. Nothing is sent to any server, cloud, or third party. Your reflections are yours alone.",
  },
  {
    title: "No Data Collection",
    icon: "\u{1F6AB}",
    content:
      "SensoryReflection does not collect, transmit, or store any personal information on external servers. We do not use analytics, tracking pixels, cookies, or any form of data harvesting. We have no way to see what you write or log.",
  },
  {
    title: "No User Accounts Required",
    icon: "\u{1F464}",
    content:
      "You do not need to create an account, provide an email address, or sign in to use this app. There is no registration, no login, and no personal identifiers collected at any point.",
  },
  {
    title: "No Third-Party Sharing",
    icon: "\u{1F512}",
    content:
      "Since we do not collect any data, there is nothing to share. Your information is never sold, rented, traded, or disclosed to any third party for any reason.",
  },
  {
    title: "No Internet Required",
    icon: "\u{1F4E1}",
    content:
      "The core features of SensoryReflection work entirely offline. Your check-ins, journal, symptoms tracker, calm-down tools, and task manager do not require an internet connection to function.",
  },
  {
    title: "Donations",
    icon: "\u{1F49B}",
    content:
      "If you choose to make a donation, you will be directed to an external payment processor. SensoryReflection does not handle, store, or have access to any payment information. The donation process is entirely managed by the third-party payment service.",
  },
  {
    title: "Data Deletion",
    icon: "\u{1F5D1}\u{FE0F}",
    content:
      "Since all data is stored locally on your device, you have complete control. Uninstalling the app will permanently delete all your data. You can also clear the app data through your device settings at any time.",
  },
  {
    title: "Children\u2019s Privacy",
    icon: "\u{1F9D2}",
    content:
      "SensoryReflection does not knowingly collect any information from anyone, including children. Since no data leaves your device, there are no age-related data concerns.",
  },
  {
    title: "Changes to This Policy",
    icon: "\u{1F4DD}",
    content:
      "If we ever update this privacy policy, the changes will be reflected within the app. Since we do not collect contact information, we cannot notify you directly \u2014 but our commitment to local-only data storage will not change.",
  },
];

export default function PrivacyScreen() {
  const colors = useColors();

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 20, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <DHeading level={1} style={{ color: colors.foreground, marginTop: 8 }}>
          Privacy Policy
        </DHeading>
        <DText style={{ color: colors.muted, marginTop: 6, marginBottom: 8 }}>
          Last updated: {LAST_UPDATED}
        </DText>

        {/* Summary Banner */}
        <View
          style={[
            styles.summaryBanner,
            {
              backgroundColor: colors.success + "15",
              borderColor: colors.success + "40",
            },
          ]}
        >
          <DText bold style={{ color: colors.success, fontSize: 15, marginBottom: 8 }}>
            {"\u{1F6E1}\u{FE0F}"} The Short Version
          </DText>
          <DText style={{ color: colors.foreground, fontSize: 15, lineHeight: 26 }}>
            Your data never leaves your phone. We collect nothing. We track nothing. We share nothing. Everything you log in SensoryReflection stays on your device and is fully under your control.
          </DText>
        </View>

        {/* Policy Sections */}
        {POLICY_SECTIONS.map((section, idx) => (
          <View
            key={idx}
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.sectionHeader}>
              <DText style={{ fontSize: 22 }}>{section.icon}</DText>
              <DHeading level={3} style={{ color: colors.foreground, flex: 1 }}>
                {section.title}
              </DHeading>
            </View>
            <DText style={{ color: colors.foreground, fontSize: 15, lineHeight: 26 }}>
              {section.content}
            </DText>
          </View>
        ))}

        {/* Contact */}
        <View
          style={[
            styles.contactCard,
            {
              backgroundColor: colors.primary + "10",
              borderColor: colors.primary + "30",
            },
          ]}
        >
          <DText bold style={{ color: colors.primary, fontSize: 14, marginBottom: 8 }}>
            Questions or Concerns?
          </DText>
          <DText style={{ color: colors.foreground, fontSize: 14, lineHeight: 24 }}>
            If you have any questions about this privacy policy or how SensoryReflection handles your data, please reach out through the app store listing or the donation page.
          </DText>
        </View>

        {/* Footer */}
        <DText
          style={{
            color: colors.muted,
            fontSize: 12,
            textAlign: "center",
            marginTop: 20,
            lineHeight: 20,
          }}
        >
          SensoryReflection is built with care for the neurodivergent community.{"\n"}
          Your privacy and safety are our highest priority.
        </DText>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryBanner: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  contactCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginTop: 8,
  },
});
