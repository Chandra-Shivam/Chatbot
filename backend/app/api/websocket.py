"""WebSocket endpoint for streaming reply suggestions."""

import json
from uuid import UUID

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.analyzer import MessageAnalyzer
from app.ai.generator import ReplyGenerator
from app.config import Settings
from app.dependencies import get_config, get_db
from app.models.base import AsyncSessionLocal
from app.repositories.conversation_repo import ConversationRepository
from app.repositories.message_repo import MessageRepository
from app.services.suggestion_service import get_ai_provider
from app.utils.logging import get_logger

logger = get_logger(__name__)

router = APIRouter()


@router.websocket("/ws/conversations/{conversation_id}")
async def websocket_suggestions(
    websocket: WebSocket,
    conversation_id: UUID,
) -> None:
    await websocket.accept()
    settings = get_config()

    try:
        while True:
            raw = await websocket.receive_text()
            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_json({"error": "Invalid JSON"})
                continue

            command = payload.get("command")
            if command != "generate":
                await websocket.send_json({"error": f"Unknown command: {command}"})
                continue

            # Open a fresh DB session for each generation request
            async with AsyncSessionLocal() as db:
                try:
                    conv_repo = ConversationRepository(db)
                    msg_repo = MessageRepository(db)

                    conversation = await conv_repo.get_with_tone_profile(
                        conversation_id
                    )
                    if conversation is None:
                        await websocket.send_json(
                            {"error": "Conversation not found"}
                        )
                        continue

                    tone = conversation.tone_profile
                    if tone is None:
                        await websocket.send_json(
                            {"error": "No tone profile assigned"}
                        )
                        continue

                    recent_msgs = await msg_repo.get_recent(conversation_id)
                    formatted = [
                        {"role": m.role.value, "content": m.content}
                        for m in recent_msgs
                    ]

                    latest = await msg_repo.get_latest(conversation_id)
                    if latest is None:
                        await websocket.send_json(
                            {"error": "No messages in conversation"}
                        )
                        continue

                    provider = get_ai_provider(settings)
                    analyzer = MessageAnalyzer(provider)
                    generator = ReplyGenerator(provider)

                    ai_analysis = await analyzer.analyze(
                        message=latest.content,
                        recent_messages=formatted,
                        context_summary=conversation.context_summary,
                    )

                    await websocket.send_json(
                        {"type": "status", "message": "Generating replies…"}
                    )

                    # Stream tokens
                    async for token in generator.generate_replies_stream(
                        incoming_message=latest.content,
                        recent_messages=formatted,
                        tone_name=tone.name,
                        tone_system_prompt=tone.system_prompt,
                        tone_custom_instructions=tone.custom_instructions,
                        goal=conversation.goal,
                        context_summary=conversation.context_summary,
                        content_filter=tone.content_filter,
                        ai_analysis=ai_analysis,
                        temperature=tone.temperature,
                        max_tokens=tone.max_tokens,
                        top_p=tone.top_p,
                        num_suggestions=settings.ai_num_suggestions,
                    ):
                        await websocket.send_json(
                            {"type": "token", "content": token}
                        )

                    await websocket.send_json({"type": "done"})
                    await db.commit()
                except Exception as e:
                    logger.error("WS generation error", error=str(e))
                    await websocket.send_json({"error": str(e)})

    except WebSocketDisconnect:
        logger.info("WebSocket disconnected", conversation_id=str(conversation_id))
