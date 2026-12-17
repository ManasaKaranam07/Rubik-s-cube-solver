import streamlit as st

st.set_page_config(
    page_title="Smart Rubik's Cube Solver",
    page_icon="🧩",
    layout="wide"
)

st.title("🧩 Smart Rubik's Cube Solver")

st.write(
    "Welcome! Scan your Rubik's Cube and learn "
    "how to solve it step by step."
)

st.divider()

st.header("Choose an option")

col1, col2 = st.columns(2)

with col1:
    st.subheader("📷 Scan Your Cube")
    st.write("Use your camera to scan all six faces.")

    if st.button("Start Scanning"):
        st.info("Camera scanning feature is coming next!")

with col2:
    st.subheader("📖 Learn to Solve")
    st.write("Learn Rubik's Cube moves step by step.")

    if st.button("Start Learning"):
        st.info("Beginner tutorials are coming next!")

st.divider()

st.caption("Smart Rubik's Cube Solver | Python Project")