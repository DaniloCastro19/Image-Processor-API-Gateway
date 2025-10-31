#!/bin/sh
set -e

# Variables
VERSION="$NEW_VERSION"
BRANCH="$CI_COMMIT_BRANCH"
IMAGE="$CI_REGISTRY_IMAGE"

set -x
echo "DEBUG: NEW_VERSION='$NEW_VERSION'"
echo "DEBUG: CI_REGISTRY_IMAGE='$CI_REGISTRY_IMAGE'"
echo "DEBUG: CI_COMMIT_BRANCH='$CI_COMMIT_BRANCH'"
echo "DEBUG: VERSION='$VERSION'"
echo "DEBUG: IMAGE='$IMAGE'"
echo "DEBUG: BRANCH='$BRANCH'"

echo "Detected version: $VERSION"
echo "Detected branch: $BRANCH"
echo "Detected repository: $IMAGE"

echo "Detected version: $VERSION"
echo "Detected branch: $BRANCH"
echo "Detected repository: $IMAGE"

# Determine tags based on branch
case "$BRANCH" in
    "main")
        ENV_TAG="PRO"
        ADDITIONAL_TAG="latest"
        ;;

    "develop")
        ENV_TAG="DEV"
        ADDITIONAL_TAG="dev-latest"
        ;;
        
    hotfix*)
        ENV_TAG="HOTFIX"
        ADDITIONAL_TAG="hotfix-latest"
        ;;
    *)
        echo "Branch no supported: $BRANCH"
        exit 1
        ;;
esac

echo "Applying tags for version $VERSION"
echo "Environment tag $ENV_TAG"
echo "Additional tag $ADDITIONAL_TAG"

# Apply tags
docker tag $IMAGE:$VERSION $IMAGE:$ENV_TAG-$VERSION 
docker tag $IMAGE:$VERSION $IMAGE:$ADDITIONAL_TAG 

# Image Push
echo "Pushing images to registry..."
docker push $IMAGE:$VERSION
docker push $IMAGE:$ENV_TAG-$VERSION
docker push $IMAGE:$ADDITIONAL_TAG

echo "Push completed successfully!"
echo "Images availables:"
echo "  - $IMAGE:$VERSION"
echo "  - $IMAGE:$ENV_TAG-$VERSION"
echo "  - $IMAGE:$ADDITIONAL_TAG"
