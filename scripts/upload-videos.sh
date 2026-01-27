#!/bin/bash

# 视频上传脚本 - 将本地视频上传到 Cloudflare R2
# 用法: ./scripts/upload-videos.sh [video_file]
# 示例: ./scripts/upload-videos.sh           # 上传所有视频
#       ./scripts/upload-videos.sh 01_01.mp4 # 上传单个视频

set -e

# 配置
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
VIDEO_DIR="${PROJECT_DIR}/课程内容/videos"
R2_BUCKET="mathcourse"
R2_ENDPOINT="https://c469fe8b39d852ea5558056b7775485f.r2.cloudflarestorage.com"

# 检查 aws cli 是否安装
if ! command -v aws &> /dev/null; then
    echo "错误: 需要安装 AWS CLI"
    echo "安装方法: brew install awscli"
    exit 1
fi

# 检查视频目录
if [ ! -d "$VIDEO_DIR" ]; then
    echo "错误: 视频目录不存在: $VIDEO_DIR"
    exit 1
fi

# 配置 AWS CLI 使用 R2 (需要先设置环境变量或 aws configure)
export AWS_ACCESS_KEY_ID="${CLOUDFLARE_R2_ACCESS_KEY_ID:-fc3b83f6f6a95581c947172e208072e5}"
export AWS_SECRET_ACCESS_KEY="${CLOUDFLARE_R2_SECRET_ACCESS_KEY:-9403577013e21fe4de55820e0eb9ffd02efeb2dce76088e828b44dc0c66e29dd}"

upload_video() {
    local file="$1"
    local filename=$(basename "$file")
    local key="videos/$filename"

    echo "上传: $filename -> s3://$R2_BUCKET/$key"

    aws s3 cp "$file" "s3://$R2_BUCKET/$key" \
        --endpoint-url "$R2_ENDPOINT" \
        --content-type "video/mp4"

    echo "完成: $filename"
}

# 主逻辑
if [ -n "$1" ]; then
    # 上传指定文件
    if [ -f "$VIDEO_DIR/$1" ]; then
        upload_video "$VIDEO_DIR/$1"
    else
        echo "错误: 文件不存在: $VIDEO_DIR/$1"
        exit 1
    fi
else
    # 上传所有 MP4 文件
    echo "扫描视频目录: $VIDEO_DIR"

    video_count=$(find "$VIDEO_DIR" -name "*.mp4" | wc -l | tr -d ' ')

    if [ "$video_count" -eq 0 ]; then
        echo "未找到任何 MP4 文件"
        exit 0
    fi

    echo "找到 $video_count 个视频文件"
    echo ""

    for file in "$VIDEO_DIR"/*.mp4; do
        if [ -f "$file" ]; then
            upload_video "$file"
            echo ""
        fi
    done

    echo "========================================="
    echo "全部上传完成！共 $video_count 个视频"
fi
