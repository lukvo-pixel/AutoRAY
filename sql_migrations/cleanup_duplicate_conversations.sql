-- Database Cleanup Script: Merge duplicate conversations
-- Finds multiple conversations between the same user-mechanic pair
-- Keeps the newest, moves all messages from old ones, deletes old records

DO $$
DECLARE
  duplicate_record RECORD;
  newest_conv_id VARCHAR;
  old_conv_id VARCHAR;
  message_count INT;
BEGIN
  FOR duplicate_record IN
    SELECT 
      user_id, 
      mechanic_id,
      COUNT(*) as conv_count,
      ARRAY_AGG(id ORDER BY last_message_at DESC) as conv_ids
    FROM chat_conversations
    GROUP BY user_id, mechanic_id
    HAVING COUNT(*) > 1
  LOOP
    -- Get the newest conversation (first in sorted array)
    newest_conv_id := duplicate_record.conv_ids[1];
    
    -- Move messages from all old conversations to the newest one
    FOR i IN 2..array_length(duplicate_record.conv_ids, 1) LOOP
      old_conv_id := duplicate_record.conv_ids[i];
      
      -- Update messages from old conversation to newest conversation
      UPDATE chat_messages 
      SET conversation_id = newest_conv_id
      WHERE conversation_id = old_conv_id;
      
      GET DIAGNOSTICS message_count = ROW_COUNT;
      
      -- Delete the old conversation
      DELETE FROM chat_conversations WHERE id = old_conv_id;
      
      RAISE NOTICE 'Merged % messages from conversation % into %', 
        message_count, old_conv_id, newest_conv_id;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Conversation deduplication complete!';
END $$;
