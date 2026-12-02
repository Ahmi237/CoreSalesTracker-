import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function Dashboard() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Core Sales Tracker
      </Text>

      <Text style={styles.subtitle}>
        Smart Sales and Inventory Management
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563EB",
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 10,
  },
});