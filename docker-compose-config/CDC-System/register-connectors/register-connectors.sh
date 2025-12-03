#!/bin/bash

CONNECTORS_DIR="connectors_config"
CONNECT_URL="http://connect:8083/connectors"
CONNECT_WAIT_URL="http://connect:8083"

# Find all .json files in the directory
CONNECTOR_FILES=$(find "${CONNECTORS_DIR}" -maxdepth 1 -type f -name "*.json" | sort)

# Check if files exist
if [ -z "${CONNECTOR_FILES}" ]; then
    echo "WARNING: No .json files found in ${CONNECTORS_DIR}"
    exit 1
fi

echo "Connector files found:"
echo "${CONNECTOR_FILES}"
echo "---"

# Process each file
for CONNECTOR_PATH in ${CONNECTOR_FILES}
do
    CONNECTOR_FILE=$(basename "${CONNECTOR_PATH}")
    CONNECTOR_NAME=$(jq -r '.name' "${CONNECTOR_PATH}")

    if [ "${CONNECTOR_NAME}" == "null" ] || [ -z "${CONNECTOR_NAME}" ]; then
        echo "ERROR: Could not get connector name from ${CONNECTOR_FILE}"
        echo "       Check that the JSON file has a 'name' field"
        continue
    fi

    if curl -s "${CONNECT_URL}/${CONNECTOR_NAME}" | grep "name" > /dev/null; then
        echo "INFO: Connector '${CONNECTOR_NAME}' already exists. Skipping registration."
    else
        echo "Registering connector '${CONNECTOR_NAME}' using ${CONNECTOR_FILE}..."

        RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" --data @"${CONNECTOR_PATH}" "${CONNECT_URL}")
        
        if echo "${RESPONSE}" | grep -q "error_code"; then
            echo "ERROR: Failed to register connector ${CONNECTOR_NAME}."
            echo "       Response: ${RESPONSE}"
        else
            echo "SUCCESS: Connector ${CONNECTOR_NAME} registered successfully."
        fi
    fi
    echo "---"
done

echo "Connector registration process completed."